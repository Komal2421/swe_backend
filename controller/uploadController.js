const asyncHandler = require("../services/asyncHandler");
const { uploadImageToSupabase } = require("../services/supabaseStorageService");

const uploadImage = asyncHandler(async (req, res) => {
  const result = await uploadImageToSupabase({
    file: req.file,
    folder: req.body.folder || "products",
  });

  return res.status(201).json({
    success: true,
    message: "Image uploaded successfully",
    data: result,
  });
});

module.exports = {
  uploadImage,
};
