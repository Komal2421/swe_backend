const path = require("path");
const { randomUUID } = require("crypto");
const { getSupabaseClient } = require("../config/supabase");
const { env } = require("../config/env");
const ApiError = require("./ApiError");

const uploadImageToSupabase = async ({ file, folder = "general" }) => {
  if (!file) {
    throw new ApiError(400, "Image file is required");
  }

  const extension = path.extname(file.originalname || "").toLowerCase() || ".jpg";
  const objectPath = `${folder}/${Date.now()}-${randomUUID()}${extension}`;

  const supabase = getSupabaseClient();

  const { error } = await supabase.storage
    .from(env.supabaseBucket)
    .upload(objectPath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new ApiError(502, "Unable to upload image to Supabase", error.message);
  }

  const { data } = supabase.storage.from(env.supabaseBucket).getPublicUrl(objectPath);

  return {
    bucket: env.supabaseBucket,
    objectPath,
    publicUrl: data.publicUrl,
  };
};

module.exports = {
  uploadImageToSupabase,
};
