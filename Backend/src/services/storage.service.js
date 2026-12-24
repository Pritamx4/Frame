import { ImageKit } from "@imagekit/nodejs";
import "dotenv/config";

const imagekit = new ImageKit({
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
});

async function uploadFile(buffer, fileName = "image.jpg", folder = "posts") {
    const result = await imagekit.files.upload({
        file: buffer.toString("base64"),
        fileName,
        folder,
    });
    return result;
}

async function deleteFile(fileId) {
    const result = await imagekit.files.delete(fileId);
    return result;
}

export { uploadFile, deleteFile };
