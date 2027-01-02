import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class AuthenticationDto {
  @ApiProperty({
    example: 'admin@gmail.com',
    description: 'Email address',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'password',
    description: 'Password',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;
}

export class RegistrationDto extends AuthenticationDto {
  @ApiProperty({
    example: 'admin',
    description: 'Уникальный ник пользователя',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  nickname: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'admin@gmail.com',
    description: 'Новый email пользователя',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    example: 'admin',
    description: 'Новый ник пользователя',
  })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(32)
  nickname?: string;
}

export class ChangePasswordDto {
  @ApiProperty({
    example: 'old-password',
    description: 'Текущий пароль пользователя',
  })
  @IsNotEmpty()
  @IsString()
  password: string;

  @ApiProperty({
    example: 'new-password',
    description: 'Новый пароль пользователя',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  newPassword: string;
}
