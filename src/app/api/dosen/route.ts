import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { getCurrentUser } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

function generateUsernameFromLecturer(namaGelar: string, nip?: string | null): string {
  // Strip common academic titles
  const cleaned = namaGelar
    .replace(/Prof\.|Dr\.|Ir\.|S\.TP\.?|M\.Si\.?|M\.P\.?|M\.Sc\.?|Ph\.D\.?|M\.T\.?|S\.Si\.?|M\.Agr\.?/gi, '')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  let base = parts.length > 0 ? parts[0].toLowerCase() : '';
  if (base.length < 3 && parts.length > 1) {
    base = (parts[0] + parts[1]).toLowerCase();
  }
  if (!base && nip) {
    base = `dosen_${nip.replace(/[^0-9]/g, '').slice(-6)}`;
  }
  if (!base) {
    base = 'dosen';
  }
  return base;
}

async function ensureUniqueUsername(baseUsername: string, excludeUserId?: string): Promise<string> {
  let candidate = baseUsername.toLowerCase().replace(/[^a-z0-9._-]/g, '');
  if (!candidate) candidate = 'dosen';
  let suffix = 0;

  while (true) {
    const testName = suffix === 0 ? candidate : `${candidate}${suffix}`;
    const existing = await prisma.user.findUnique({ where: { username: testName } });
    if (!existing || (excludeUserId && existing.id === excludeUserId)) {
      return testName;
    }
    suffix++;
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';

    const lecturers = await prisma.lecturer.findMany({
      where: search
        ? {
            OR: [
              { namaGelar: { contains: search } },
              { nip: { contains: search } },
              { email: { contains: search } },
            ],
          }
        : undefined,
      include: {
        users: {
          select: {
            id: true,
            username: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'asc' },
        },
        _count: {
          select: {
            mahasiswaUtama: { where: { isArchived: false, statusAkademik: 'aktif' } },
            mahasiswaPendamping: { where: { isArchived: false, statusAkademik: 'aktif' } },
          },
        },
      },
      orderBy: { namaGelar: 'asc' },
    });

    const formatted = lecturers.map((lec) => {
      const primaryAccount = lec.users && lec.users.length > 0 ? lec.users[0] : null;
      return {
        id: lec.id,
        nip: lec.nip,
        namaGelar: lec.namaGelar,
        email: lec.email,
        noHp: lec.noHp,
        bidangKeahlian: lec.bidangKeahlian,
        isActive: lec.isActive,
        totalBimbinganUtama: lec._count.mahasiswaUtama,
        totalBimbinganPendamping: lec._count.mahasiswaPendamping,
        totalBeban: lec._count.mahasiswaUtama + lec._count.mahasiswaPendamping,
        hasAccount: !!primaryAccount,
        account: primaryAccount,
        accounts: lec.users,
      };
    });

    return NextResponse.json({ data: formatted });
  } catch (error: any) {
    console.error('Error fetching lecturers:', error);
    return NextResponse.json({ error: 'Gagal mengambil data dosen.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'ADMIN' && user.role !== 'KAPRODI')) {
      return NextResponse.json({ error: 'Hanya Administrator atau Kaprodi yang dapat mengelola akun dosen.' }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;

    // MODE 1: Create or Update User Account for an Existing Lecturer
    if (action === 'manage_account') {
      const { lecturerId, username, password, role, isActive } = body;
      if (!lecturerId) {
        return NextResponse.json({ error: 'ID Dosen wajib diisi.' }, { status: 400 });
      }

      const lecturer = await prisma.lecturer.findUnique({
        where: { id: lecturerId },
        include: { users: true },
      });

      if (!lecturer) {
        return NextResponse.json({ error: 'Data dosen tidak ditemukan.' }, { status: 404 });
      }

      const existingAccount = lecturer.users && lecturer.users.length > 0 ? lecturer.users[0] : null;
      const desiredUsername = (username || '').trim().toLowerCase();

      if (!desiredUsername) {
        return NextResponse.json({ error: 'Username akun login wajib diisi.' }, { status: 400 });
      }

      // Check username uniqueness
      const conflictUser = await prisma.user.findUnique({ where: { username: desiredUsername } });
      if (conflictUser && (!existingAccount || conflictUser.id !== existingAccount.id)) {
        return NextResponse.json(
          { error: `Username "${desiredUsername}" sudah digunakan oleh akun lain (${conflictUser.name}). Silakan pilih username lain.` },
          { status: 400 }
        );
      }

      const targetRole = role === 'KAPRODI' || role === 'ADMIN' ? role : 'DOSEN';
      const targetActive = isActive !== undefined ? Boolean(isActive) : true;

      let savedAccount;
      let plainPasswordUsed: string | null = null;

      if (existingAccount) {
        const updateData: any = {
          username: desiredUsername,
          name: lecturer.namaGelar,
          email: lecturer.email,
          role: targetRole,
          isActive: targetActive,
        };
        if (password && password.trim()) {
          plainPasswordUsed = password.trim();
          updateData.password = await bcrypt.hash(plainPasswordUsed, 10);
        }

        savedAccount = await prisma.user.update({
          where: { id: existingAccount.id },
          data: updateData,
          select: {
            id: true,
            username: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            lecturerId: true,
          },
        });

        await logAudit({
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'UPDATE',
          entity: 'User',
          entityId: savedAccount.id,
          details: `Memperbarui akun login dosen ${lecturer.namaGelar} (username: ${savedAccount.username}, role: ${savedAccount.role}${plainPasswordUsed ? ', reset password' : ''})`,
        });
      } else {
        plainPasswordUsed = password && password.trim() ? password.trim() : 'dosen123';
        const hashedPassword = await bcrypt.hash(plainPasswordUsed, 10);

        savedAccount = await prisma.user.create({
          data: {
            username: desiredUsername,
            name: lecturer.namaGelar,
            email: lecturer.email,
            password: hashedPassword,
            role: targetRole,
            lecturerId: lecturer.id,
            isActive: targetActive,
          },
          select: {
            id: true,
            username: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
            lecturerId: true,
          },
        });

        await logAudit({
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'CREATE',
          entity: 'User',
          entityId: savedAccount.id,
          details: `Membuat akun login baru untuk dosen ${lecturer.namaGelar} (username: ${savedAccount.username})`,
        });
      }

      return NextResponse.json({
        success: true,
        account: savedAccount,
        plainPassword: plainPasswordUsed,
        message: existingAccount
          ? `Akun login untuk ${lecturer.namaGelar} (@${savedAccount.username}) berhasil diperbarui.`
          : `Akun login baru untuk ${lecturer.namaGelar} (@${savedAccount.username}) berhasil dibuat.`,
      });
    }

    // MODE 2: Bulk Generate Accounts for Lecturers without an Account
    if (action === 'bulk_generate_accounts') {
      const defaultPassword = (body.defaultPassword || 'dosen123').trim() || 'dosen123';
      const hashedPassword = await bcrypt.hash(defaultPassword, 10);

      const lecturersWithoutAccount = await prisma.lecturer.findMany({
        where: {
          users: { none: {} },
        },
        orderBy: { namaGelar: 'asc' },
      });

      const createdAccounts: any[] = [];
      for (const lec of lecturersWithoutAccount) {
        const baseUname = generateUsernameFromLecturer(lec.namaGelar, lec.nip);
        const uniqueUname = await ensureUniqueUsername(baseUname);

        const newUser = await prisma.user.create({
          data: {
            username: uniqueUname,
            name: lec.namaGelar,
            email: lec.email,
            password: hashedPassword,
            role: 'DOSEN',
            lecturerId: lec.id,
            isActive: true,
          },
          select: {
            id: true,
            username: true,
            name: true,
            role: true,
            lecturerId: true,
          },
        });

        createdAccounts.push({
          ...newUser,
          plainPassword: defaultPassword,
        });
      }

      if (createdAccounts.length > 0) {
        await logAudit({
          userId: user.id,
          userName: user.name,
          userRole: user.role,
          action: 'CREATE',
          entity: 'User',
          details: `Generate massal ${createdAccounts.length} akun login dosen pembimbing.`,
        });
      }

      return NextResponse.json({
        success: true,
        createdCount: createdAccounts.length,
        createdAccounts,
        message:
          createdAccounts.length > 0
            ? `Berhasil membuat ${createdAccounts.length} akun login dosen baru (kata sandi default: ${defaultPassword}).`
            : 'Seluruh dosen di database sudah memiliki akun login aktif.',
      });
    }

    // MODE 3: Create New Lecturer (+ Automatic User Account)
    const {
      nip,
      namaGelar,
      email,
      noHp,
      bidangKeahlian,
      createAccount = true,
      username,
      password,
      role = 'DOSEN',
    } = body;

    if (!namaGelar || !namaGelar.trim()) {
      return NextResponse.json({ error: 'Nama dan gelar dosen wajib diisi.' }, { status: 400 });
    }

    let finalUsername = '';
    if (createAccount) {
      if (username && username.trim()) {
        finalUsername = username.trim().toLowerCase();
        const existingUser = await prisma.user.findUnique({ where: { username: finalUsername } });
        if (existingUser) {
          return NextResponse.json(
            { error: `Username "${finalUsername}" sudah digunakan. Silakan gunakan username lain.` },
            { status: 400 }
          );
        }
      } else {
        const baseUname = generateUsernameFromLecturer(namaGelar.trim(), nip);
        finalUsername = await ensureUniqueUsername(baseUname);
      }
    }

    const lecturer = await prisma.lecturer.create({
      data: {
        nip: nip?.trim() || null,
        namaGelar: namaGelar.trim(),
        email: email?.trim() || null,
        noHp: noHp?.trim() || null,
        bidangKeahlian: bidangKeahlian?.trim() || null,
        isActive: true,
      },
    });

    let createdAccount: any = null;
    if (createAccount) {
      const plainPassword = password && password.trim() ? password.trim() : 'dosen123';
      const hashedPassword = await bcrypt.hash(plainPassword, 10);
      const targetRole = role === 'KAPRODI' ? 'KAPRODI' : 'DOSEN';

      const newUser = await prisma.user.create({
        data: {
          username: finalUsername,
          name: lecturer.namaGelar,
          email: lecturer.email,
          password: hashedPassword,
          role: targetRole,
          lecturerId: lecturer.id,
          isActive: true,
        },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      });

      createdAccount = {
        ...newUser,
        plainPassword,
      };
    }

    await logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'CREATE',
      entity: 'Lecturer',
      entityId: lecturer.id,
      details: `Menambahkan dosen baru: ${lecturer.namaGelar}${createdAccount ? ` beserta akun login @${createdAccount.username}` : ''}`,
    });

    return NextResponse.json({
      success: true,
      data: lecturer,
      createdAccount,
      message: createdAccount
        ? `Dosen ${lecturer.namaGelar} beserta akun login (@${createdAccount.username}) berhasil dibuat.`
        : `Dosen ${lecturer.namaGelar} berhasil ditambahkan.`,
    });
  } catch (error: any) {
    console.error('Error creating lecturer:', error);
    return NextResponse.json({ error: error.message || 'Gagal menambahkan dosen.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || (user.role !== 'ADMIN' && user.role !== 'KAPRODI')) {
      return NextResponse.json({ error: 'Hanya Administrator yang dapat mengubah data dosen.' }, { status: 403 });
    }

    const body = await req.json();
    const { id, nip, namaGelar, email, noHp, bidangKeahlian, isActive } = body;

    if (!id || !namaGelar) {
      return NextResponse.json({ error: 'ID dan Nama Dosen wajib diisi.' }, { status: 400 });
    }

    const updated = await prisma.lecturer.update({
      where: { id },
      data: {
        nip: nip !== undefined ? (nip ? nip.trim() : null) : undefined,
        namaGelar: namaGelar.trim(),
        email: email !== undefined ? (email ? email.trim() : null) : undefined,
        noHp: noHp !== undefined ? (noHp ? noHp.trim() : null) : undefined,
        bidangKeahlian: bidangKeahlian !== undefined ? bidangKeahlian.trim() : undefined,
        isActive: isActive !== undefined ? Boolean(isActive) : undefined,
      },
    });

    // Sync lecturer name & email to linked User accounts
    await prisma.user.updateMany({
      where: { lecturerId: id },
      data: {
        name: namaGelar.trim(),
        ...(email !== undefined ? { email: email ? email.trim() : null } : {}),
      },
    });

    await logAudit({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'UPDATE',
      entity: 'Lecturer',
      entityId: id,
      details: `Pembaruan data dosen ${updated.namaGelar}`,
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Data dosen ${updated.namaGelar} berhasil diperbarui.`,
    });
  } catch (error: any) {
    console.error('Error updating lecturer:', error);
    return NextResponse.json({ error: error.message || 'Gagal memperbarui dosen.' }, { status: 500 });
  }
}
