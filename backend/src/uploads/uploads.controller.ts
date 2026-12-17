import {
  BadRequestException,
  Controller,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AdminGuard } from "../auth/auth.guard.js";
import { CloudinaryService, UPLOAD_FOLDERS, type UploadFolder } from "./cloudinary.service.js";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

@Controller("admin/uploads")
@UseGuards(AdminGuard)
export class UploadsController {
  constructor(private readonly cloudinary: CloudinaryService) {}

  @Post("image")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: MAX_BYTES, files: 1 } }))
  upload(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Query("folder") folder: string | undefined,
  ) {
    if (!file) throw new BadRequestException("Choose a photo to upload.");
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      throw new BadRequestException("Photos must be JPG, PNG or WebP.");
    }
    const target = (folder ?? "gallery") as UploadFolder;
    if (!Object.hasOwn(UPLOAD_FOLDERS, target))
      throw new BadRequestException("Unknown upload folder.");
    return this.cloudinary.uploadImage(file.buffer, target);
  }
}
