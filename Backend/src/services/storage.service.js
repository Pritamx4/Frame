import { ImageKit } from "@imagekit/nodejs";
import "dotenv/config";

const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

// Upload file to ImageKit
async function uploadFile(buffer, fileName = "image.jpg", folder = "posts") {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("Invalid or empty file buffer");
    }

    if (typeof fileName !== "string" || !fileName.trim()) {
        throw new Error("Invalid file name");
    }

    if (typeof folder !== "string" || !folder.trim()) {
        throw new Error("Invalid upload folder");
    }

    const result = await imagekit.files.upload({
        file: buffer.toString("base64"),
        fileName: fileName.trim(),
        folder: folder.trim(),
    });

    if (!result.url || !result.fileId) {
        throw new Error("ImageKit upload failed to return file details");
    }

    return result;
}

// Delete file from ImageKit
async function deleteFile(fileId) {
    if (typeof fileId !== "string" || !fileId.trim()) {
        throw new Error("Invalid ImageKit file ID");
    }

    return await imagekit.files.delete(fileId);
}

export { uploadFile, deleteFile };
