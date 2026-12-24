import multer from "multer";

const upload = multer({
    storage: multer.memoryStorage(),

    // Maximum file size: 5 MB
    limits: {
        fileSize: 5 * 1024 * 1024,
    },

    // Allow only image files
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPEG, PNG and WEBP images are allowed."));
        }
    },
});

function uploadSingleImage(fieldName) {
    return (req, res, next) => {
        upload.single(fieldName)(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    message: error.message,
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
