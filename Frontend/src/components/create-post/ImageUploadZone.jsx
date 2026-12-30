import { Image as ImageIcon, Upload } from "lucide-react";

const ImageUploadZone = ({ preview, fileName, onFileChange }) => (
  <div>
    <label className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-subtle">
      <ImageIcon size={12} strokeWidth={2} aria-hidden="true" />
      Image
    </label>
    <label
      htmlFor="image-upload"
      className={`flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-dashed border-line-subtle bg-surface transition-colors duration-150 hover:border-line-strong ${
        preview ? "min-h-0" : "min-h-[180px]"
      }`}
    >
      {preview ? (
        <div className="w-full">
          <img src={preview} alt="Preview" className="block max-h-[300px] w-full object-cover" />
          <div className="flex items-center gap-2 border-t border-line-subtle px-3.5 py-2.5">
            <ImageIcon
              size={12}
              strokeWidth={1.75}
              className="shrink-0 text-faint"
              aria-hidden="true"
            />
            <span className="flex-1 truncate text-[11px] text-subtle">{fileName}</span>
            <span className="flex shrink-0 items-center gap-1 text-[10px] text-faint">
              <Upload size={10} strokeWidth={2} aria-hidden="true" />
              Change
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[14px] border border-line-2 bg-surface-3">
            <Upload size={20} strokeWidth={1.5} className="text-[#555]" aria-hidden="true" />
          </div>
          <div>
            <p className="m-0 mb-1 text-[13px] font-medium text-ink">
              Click to select image
            </p>
            <p className="m-0 text-[11px] text-faint">PNG · JPG · WEBP</p>
          </div>
        </div>
      )}
    </label>
    <input
      id="image-upload"
      type="file"
      name="image"
      accept="image/jpeg, image/png, image/webp"
      required
      onChange={onFileChange}
      className="hidden"
    />
  </div>
);

export default ImageUploadZone;
