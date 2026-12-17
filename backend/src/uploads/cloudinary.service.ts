import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import { cloudinaryConfig } from "../config.js";

/** Where each kind of upload is stored in Cloudinary. */
export const UPLOAD_FOLDERS = {
  gallery: "eli/gallery",
  team: "eli/team",
  pages: "eli/pages",
} as const;
export type UploadFolder = keyof typeof UPLOAD_FOLDERS;

export type UploadedImage = {
  imageUrl: string;
  imagePublicId: string;
  width: number;
  height: number;
};

@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private readonly config = cloudinaryConfig();

  constructor() {
    if (this.config) {
      cloudinary.config({
        cloud_name: this.config.cloudName,
        api_key: this.config.apiKey,
        api_secret: this.config.apiSecret,
        secure: true,
      });
    }
  }

  async uploadImage(buffer: Buffer, folder: UploadFolder = "gallery"): Promise<UploadedImage> {
    if (!this.config) {
      throw new ServiceUnavailableException(
        "Photo uploads aren't set up yet. Ask the tech team to add the Cloudinary keys.",
      );
    }
    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: UPLOAD_FOLDERS[folder], resource_type: "image" }, (error, res) =>
          error || !res ? reject(error ?? new Error("Empty upload response")) : resolve(res),
        )
        .end(buffer);
    });
    return {
      // Capped at 1600px wide, best format/quality for each browser.
      imageUrl: cloudinary.url(result.public_id, {
        secure: true,
        version: result.version,
        transformation: [
          { width: 1600, crop: "limit" },
          { fetch_format: "auto", quality: "auto" },
        ],
      }),
      imagePublicId: result.public_id,
      width: result.width,
      height: result.height,
    };
  }

  /** Best effort: a failed cleanup shouldn't block the admin's delete. */
  async deleteImage(publicId: string): Promise<void> {
    if (!this.config || !publicId.startsWith("eli/")) return;
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      this.logger.warn(`Could not delete Cloudinary image ${publicId}: ${String(error)}`);
    }
  }

  /** Site photos must be images this account uploaded, not arbitrary links. */
  isOwnImageUrl(url: string): boolean {
    if (!this.config) return false;
    return url.startsWith(`https://res.cloudinary.com/${this.config.cloudName}/image/upload/`);
  }
}
