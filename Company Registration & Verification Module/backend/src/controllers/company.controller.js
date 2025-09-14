const { getPool } = require('../config/db');
const cloudinary = require('../config/cloudinary');
const multer = require('multer');
const fs = require('fs');
const upload = multer({ dest: 'uploads/' });

exports.createProfile = async (req, res, next) => {
  try {
    const owner_id = req.user.userId;
    const { company_name, address, city, state, country, postal_code, website, industry } = req.body;
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO company_profile (owner_id, company_name, address, city, state, country, postal_code, website, industry) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [owner_id, company_name, address, city, state, country, postal_code, website, industry]
    );
    res.json({ success: true, data: { company_id: result.rows[0].id } });
  } catch (err) { next(err); }
};

exports.getProfile = async (req, res, next) => {
  try {
    const owner_id = req.user.userId;
    const pool = getPool();
    const r = await pool.query('SELECT * FROM company_profile WHERE owner_id = $1', [owner_id]);
    res.json({ success: true, data: r.rows[0] || null });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const owner_id = req.user.userId;
    const { company_name, address, city, state, country, postal_code, website, industry } = req.body;
    const pool = getPool();
    await pool.query(
      `UPDATE company_profile SET company_name=$1,address=$2,city=$3,state=$4,country=$5,postal_code=$6,website=$7,industry=$8,updated_at=NOW() WHERE owner_id=$9`,
      [company_name,address,city,state,country,postal_code,website,industry,owner_id]
    );
    res.json({ success: true });
  } catch (err) { next(err); }
};

exports.uploadLogo = [
  upload.single('logo'),
  async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ success: false, message: 'No file' });
      const result = await cloudinary.uploader.upload(req.file.path, { folder: "company_logos" });
      fs.unlinkSync(req.file.path);
      const pool = getPool();
      await pool.query('UPDATE company_profile SET logo_url=$1 WHERE owner_id=$2', [result.secure_url, req.user.userId]);
      res.json({ success: true, url: result.secure_url });
    } catch (err) { next(err); }
  }
];

exports.uploadBanner = [
  upload.single('banner'),
  async (req, res, next) => {
    try {
      if (!req.file) return res.status(400).json({ success: false, message: 'No file' });
      const result = await cloudinary.uploader.upload(req.file.path, { folder: "company_banners" });
      fs.unlinkSync(req.file.path);
      const pool = getPool();
      await pool.query('UPDATE company_profile SET banner_url=$1 WHERE owner_id=$2', [result.secure_url, req.user.userId]);
      res.json({ success: true, url: result.secure_url });
    } catch (err) { next(err); }
  }
];
