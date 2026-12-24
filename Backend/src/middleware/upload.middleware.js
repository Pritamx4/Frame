import multer from "multer";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = {
    "image/jpeg": "jpeg",
    "image/png": "png",
    "image/webp": "webp",
};

// Validate actual file signature (magic bytes)
function validateImageBuffer(buffer, mimetype) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
        return false;
    }
    switch (mimetype) {
        case "image/jpeg":
            return (
                buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
            );
        case "image/png":
            return buffer
                .subarray(0, 8)
                .equals(
                    Buffer.from([
                        0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
                    ]),
                );
        case "image/webp":
            return (
                buffer.toString("ascii", 0, 4) === "RIFF" &&
                buffer.toString("ascii", 8, 12) === "WEBP"
            );
        default:
            return false;
    }
}
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        if (!allowedTypes[file.mimetype]) {
            return cb(new Error("Only JPEG, PNG and WEBP images are allowed."));
        }
        cb(null, true);
    },
});
function uploadSingleImage(fieldName) {
    return (req, res, next) => {
        upload.single(fieldName)(req, res, (error) => {
            if (error) {
                if (error instanceof multer.MulterError) {
                    if (error.code === "LIMIT_FILE_SIZE") {
                        return res.status(400).json({
                            message: "Image size cannot exceed 5 MB.",
                        });
                    }
                    if (error.code === "LIMIT_UNEXPECTED_FILE") {
                        return res.status(400).json({
                            message: "Unexpected file field or too many files.",
                        });
                    }
                }
                return res.status(400).json({
                    message: error.message || "File upload failed.",
                });
            }
            if (
                req.file &&
                !validateImageBuffer(req.file.buffer, req.file.mimetype)
            ) {
                return res.status(400).json({
                    message:
                        "Invalid image file. Please upload a valid JPEG, PNG or WEBP image.",
                });
            }
            next();
        });
    };
}

export default {
    upload,
    uploadSingleImage,
};
