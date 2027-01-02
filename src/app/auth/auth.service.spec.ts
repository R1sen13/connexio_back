import { AuthService } from './auth.service';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../infrastracture/prisma/prisma.service';
import { RedisService } from '../../infrastracture/redis/redis.service';
import { JwtService } from '@nestjs/jwt';
import { hashData, verifyData } from '../../common/helpers/hash-verify.helper';
import { createHash } from 'node:crypto';

describe('AuthService', () => {
  let service: AuthService;

  const prismaMock = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  const multiMock = {
    hSet: jest.fn().mockReturnThis(),
    expire: jest.fn().mockReturnThis(),
    exec: jest.fn().mockResolvedValue([]),
  };

  const redisClientMock = {
    hGetAll: jest.fn(),
    del: jest.fn(),
    multi: jest.fn().mockReturnValue(multiMock),
  };

  const redisMock = {
    getClient: jest.fn().mockReturnValue(redisClientMock),
  };

  const jwtMock = {
    signAsync: jest.fn(),
    verifyAsync: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: RedisService,
          useValue: redisMock,
        },
        {
          provide: JwtService,
          useValue: jwtMock,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('registers a new user and creates tokens', async () => {
    prismaMock.user.findFirst.mockResolvedValue(null);

    prismaMock.user.create.mockResolvedValue({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    jwtMock.signAsync.mockResolvedValueOnce('access-token').mockResolvedValueOnce('refresh-token');

    const result = await service.register({
      email: 'admin@gmail.com',
      password: 'password',
      nickname: 'admin',
    });

    expect(result).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });

    expect(prismaMock.user.create).toHaveBeenCalled();
    expect(redisClientMock.multi).toHaveBeenCalled();
  });

  it('rejects registration when email is already occupied', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      service.register({
        email: 'admin@gmail.com',
        password: 'password',
        nickname: 'admin',
      }),
    ).rejects.toThrow('Email or nickname already exists');

    expect(prismaMock.user.create).not.toHaveBeenCalled();
    expect(redisMock.getClient).not.toHaveBeenCalled();
    expect(jwtMock.signAsync).not.toHaveBeenCalled();
  });

  it('rejects registration when nickname is already occupied', async () => {
    prismaMock.user.findFirst.mockResolvedValue({
      id: 'other-user-id',
      email: 'other@gmail.com',
      nickname: 'admin',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      service.register({
        email: 'new@gmail.com',
        password: 'password',
        nickname: 'admin',
      }),
    ).rejects.toThrow('Email or nickname already exists');

    expect(prismaMock.user.create).not.toHaveBeenCalled();
  });

  it('logins an existing user', async () => {
    const password = 'password';
    const passwordHash = await hashData(password);
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    jwtMock.signAsync.mockResolvedValueOnce('access-token').mockResolvedValueOnce('refresh-token');

    const result = await service.login({
      email: 'admin@gmail.com',
      password: 'password',
    });

    expect(result).toEqual({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    });
  });

  it('gets profile', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash: 'hashedPassword',
      createdAt: new Date(3600 * 24 * 1000),
      updatedAt: new Date(),
    });

    const result = await service.profile('user-id');

    expect(result).toEqual({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      createdAt: new Date(3600 * 24 * 1000),
    });
  });

  it('throws on non-existing user', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    await expect(service.profile('user-id')).rejects.toThrow('User is not authorized');
  });

  it('updates profile information', async () => {
    const user = {
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const updatedUser = { ...user, email: 'new@gmail.com', nickname: 'new-admin' };

    prismaMock.user.findUnique.mockResolvedValue(user);
    prismaMock.user.findFirst.mockResolvedValue(null);
    prismaMock.user.update.mockResolvedValue(updatedUser);

    const result = await service.updateProfile('user-id', {
      email: 'new@gmail.com',
      nickname: 'new-admin',
    });

    expect(result).toEqual({
      id: 'user-id',
      email: 'new@gmail.com',
      nickname: 'new-admin',
      createdAt: updatedUser.createdAt,
    });
    expect(prismaMock.user.update).toHaveBeenCalled();
  });

  it('rejects profile information already used by another user', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash: 'hashed-password',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prismaMock.user.findFirst.mockResolvedValue({ id: 'another-user' });

    await expect(
      service.updateProfile('user-id', {
        email: 'used@gmail.com',
        nickname: 'used-name',
      }),
    ).rejects.toThrow('Email or nickname already exists');

    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it('changes password after verifying the current password', async () => {
    const passwordHash = await hashData('old-password');

    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    prismaMock.user.update.mockResolvedValue({});

    const result = await service.changePassword('user-id', {
      password: 'old-password',
      newPassword: 'new-password',
    });

    expect(result).toEqual({ success: true });
    expect(prismaMock.user.update).toHaveBeenCalled();
  });

  it('rejects password changes with an incorrect current password', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: 'user-id',
      email: 'admin@gmail.com',
      nickname: 'admin',
      passwordHash: await hashData('old-password'),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      service.changePassword('user-id', {
        password: 'wrong-password',
        newPassword: 'new-password',
      }),
    ).rejects.toThrow('Current password is incorrect');

    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it('rotates refresh session', async () => {
    jwtMock.verifyAsync.mockResolvedValue({
      sub: 'user-id',
      sid: 'old-session-id',
      type: 'refresh',
    });

    const tokenHash = createHash('sha256').update('refresh-token').digest('hex');

    redisClientMock.hGetAll.mockResolvedValue({
      userId: 'user-id',
      refreshTokenHash: tokenHash,
      createdAt: new Date().toISOString(),
    });

    jwtMock.signAsync
      .mockResolvedValueOnce('new-access-token')
      .mockResolvedValueOnce('new-refresh-token');

    const result = await service.refresh('refresh-token');

    expect(result).toEqual({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });

    expect(redisClientMock.del).toHaveBeenCalledWith('auth:session:old-session-id');
  });

  it('deletes session on logout', async () => {
    jwtMock.verifyAsync.mockResolvedValue({
      sub: 'user-id',
      sid: 'session-id',
      type: 'refresh',
    });

    redisClientMock.hGetAll.mockResolvedValue({
      userId: 'user-id',
      refreshTokenHash: 'hash',
    });

    await service.logout('refresh-token');

    expect(redisClientMock.del).toHaveBeenCalledWith('auth:session:session-id');
  });

  it('hashes and verifies password', async () => {
    const password = 'password';
    const hash = await hashData(password);

    await expect(verifyData(hash, password)).resolves.toBe(true);
    await expect(verifyData(hash, 'wrong-password')).resolves.toBe(false);
  });
});
