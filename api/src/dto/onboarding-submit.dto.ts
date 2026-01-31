import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';

class ProfileDto {
  @IsString({ message: 'Full name must be a string' })
  @IsNotEmpty({ message: 'Full name is required' })
  @MaxLength(255, { message: 'Full name must not exceed 255 characters' })
  fullName!: string;

  @IsDateString({}, { message: 'Date of birth must be a valid date string' })
  @IsNotEmpty({ message: 'Date of birth is required' })
  dob!: string;

  @IsString({ message: 'Nationality must be a string' })
  @IsNotEmpty({ message: 'Nationality is required' })
  @MaxLength(100, { message: 'Nationality must not exceed 100 characters' })
  nationality!: string;
}

class DocumentDto {
  @IsString({ message: 'Document type must be a string' })
  @IsNotEmpty({ message: 'Document type is required' })
  @MaxLength(100, { message: 'Document type must not exceed 100 characters' })
  documentType!: string;

  @IsString({ message: 'Document number must be a string' })
  @IsNotEmpty({ message: 'Document number is required' })
  @MaxLength(255, { message: 'Document number must not exceed 255 characters' })
  documentNumber!: string;
}

class AddressDto {
  @IsString({ message: 'Address line must be a string' })
  @IsNotEmpty({ message: 'Address line is required' })
  @MaxLength(255, { message: 'Address line must not exceed 255 characters' })
  addressLine!: string;

  @IsString({ message: 'City must be a string' })
  @IsNotEmpty({ message: 'City is required' })
  @MaxLength(100, { message: 'City must not exceed 100 characters' })
  city!: string;

  @IsString({ message: 'Country must be a string' })
  @IsNotEmpty({ message: 'Country is required' })
  @MaxLength(100, { message: 'Country must not exceed 100 characters' })
  country!: string;
}

class ConsentsDto {
  @IsBoolean({ message: 'Terms accepted must be a boolean' })
  @IsNotEmpty({ message: 'Terms accepted is required' })
  termsAccepted!: boolean;
}

class DraftDto {
  @ValidateNested()
  @Type(() => ProfileDto)
  @IsNotEmpty({ message: 'Profile is required' })
  profile!: ProfileDto;

  @ValidateNested()
  @Type(() => DocumentDto)
  @IsNotEmpty({ message: 'Document is required' })
  document!: DocumentDto;

  @ValidateNested()
  @Type(() => AddressDto)
  @IsNotEmpty({ message: 'Address is required' })
  address!: AddressDto;

  @ValidateNested()
  @Type(() => ConsentsDto)
  @IsNotEmpty({ message: 'Consents is required' })
  consents!: ConsentsDto;
}

export class OnboardingSubmitDto {
  @ValidateNested()
  @Type(() => DraftDto)
  @IsNotEmpty({ message: 'Draft is required' })
  draft!: DraftDto;
}
