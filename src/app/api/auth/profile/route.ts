import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { getCurrentUser, signToken, COOKIE_NAME } from '@/lib/auth';
import { logAudit } from '@/lib/audit';

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        role: true,
        lecturerId: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        lecturer: {
          include: {
            _count: {
              select: {
                mahasiswaUtama: { where: { isArchived: false, statusAkademik: 'aktif' } },
                mahasiswaPendamping: { where: { isArchived: false, statusAkademik: 'aktif' } },
              },
            },
          },
        },
      },
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'Pengguna tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ data: dbUser });
  } catch (error: any) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Gagal memuat profil pengguna.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: 'Tidak terautentikasi' }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    const dbUser = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      include: { lecturer: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 404 });
    }

    // ACTION 1: Change Password
    if (action === 'change_password') {
      const { currentPassword, newPassword, confirmPassword } = body;

      if (!currentPassword || !newPassword || !confirmPassword) {
        return NextResponse.json(
          { error: 'Kata sandi saat ini, kata sandi baru, dan konfirmasi wajib diisi.' },
          { status: 400 }
        );
      }

      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Kata sandi baru minimal harus terdiri dari 6 karakter.' },
          { status: 400 }
        );
      }

      if (newPassword !== confirmPassword) {
        return NextResponse.json(
          { error: 'Konfirmasi kata sandi baru tidak cocok.' },
          { status: 400 }
        );
      }

      const isCurrentValid = await bcrypt.compare(currentPassword, dbUser.password);
      if (!isCurrentValid) {
        return NextResponse.json(
          { error: 'Kata sandi saat ini yang Anda masukkan salah.' },
          { status: 400 }
        );
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 10);
      await prisma.user.update({
        where: { id: dbUser.id },
        data: { password: hashedNewPassword },
      });

      await logAudit({
        userId: dbUser.id,
        userName: dbUser.name,
        userRole: dbUser.role,
        action: 'UPDATE',
        entity: 'User',
        entityId: dbUser.id,
        details: `Pengguna ${dbUser.name} (@${dbUser.username}) memperbarui kata sandi akun di halaman Profil.`,
      });

      return NextResponse.json({
        success: true,
        message: 'Kata sandi akun Anda berhasil diperbarui.',
      });
    }

    // ACTION 2: Update Profile & Contact Details
    const { username, name, email, nip, noHp, bidangKeahlian } = body;

    const cleanUsername = (username || dbUser.username).trim().toLowerCase();
    const cleanName = (name || dbUser.name).trim();
    const cleanEmail = email !== undefined ? (email ? email.trim() : null) : dbUser.email;

    if (!cleanUsername || !cleanName) {
      return NextResponse.json(
        { error: 'Nama lengkap dan username wajib diisi.' },
        { status: 400 }
      );
    }

    // Check username conflict
    if (cleanUsername !== dbUser.username) {
      const existing = await prisma.user.findUnique({
        where: { username: cleanUsername },
      });
      if (existing && existing.id !== dbUser.id) {
        return NextResponse.json(
          { error: `Username "${cleanUsername}" sudah digunakan oleh akun lain.` },
          { status: 400 }
        );
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: dbUser.id },
      data: {
        username: cleanUsername,
        name: cleanName,
        email: cleanEmail,
      },
    });

    if (dbUser.lecturerId) {
      await prisma.lecturer.update({
        where: { id: dbUser.lecturerId },
        data: {
          namaGelar: cleanName,
          email: cleanEmail,
          nip: nip !== undefined ? (nip ? nip.trim() : null) : undefined,
          noHp: noHp !== undefined ? (noHp ? noHp.trim() : null) : undefined,
          bidangKeahlian:
            bidangKeahlian !== undefined
              ? bidangKeahlian
                ? bidangKeahlian.trim()
                : null
              : undefined,
        },
      });
    }

    await logAudit({
      userId: dbUser.id,
      userName: updatedUser.name,
      userRole: updatedUser.role,
      action: 'UPDATE',
      entity: 'User',
      entityId: dbUser.id,
      details: `Memperbarui informasi profil pengguna (@${updatedUser.username}).`,
    });

    const newSessionPayload = {
      id: updatedUser.id,
      username: updatedUser.username,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role as 'ADMIN' | 'KAPRODI' | 'DOSEN',
      lecturerId: updatedUser.lecturerId,
    };

    const token = signToken(newSessionPayload);
    const response = NextResponse.json({
      success: true,
      user: newSessionPayload,
      message: 'Informasi profil Anda berhasil diperbarui.',
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: error.message || 'Gagal memperbarui profil pengguna.' },
      { status: 500 }
    );
  }
}
