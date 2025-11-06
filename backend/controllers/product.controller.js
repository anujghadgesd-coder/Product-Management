const db = require("../index");

const Product = db.Product
const Category = db.Category;

const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const XLSX = require('xlsx');
const fs = require('fs');
const ExcelJS = require('exceljs');
const path = require('path');


const createProduct = async (req, res) => {
  try {
    const { name, price, categoryId } = req.body;
    const image = req.file ? req.file.filename : null;

    // 1️⃣ Basic validation
    if (!name || !price || !categoryId) {
      return res.status(400).json({ message: 'Name, price and category are required.' });
    }

    // 2️⃣ Verify that category exists
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }


    // 4️⃣ Create product
    const product = await Product.create({
      uniqueId: uuidv4(),
      name: name.trim(),
      price: parseFloat(price),
      categoryId,
      image,
    });

    // 5️⃣ Respond success
    return res.status(201).json({
      message: 'Product created successfully.',
      product,
    });
  } catch (err) {
    console.error('Error creating product:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

const getProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const sort = req.query.sort === 'desc' ? 'DESC' : 'ASC';
    const search = (req.query.search || '').trim();

    const whereClause = search
      ? {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },           // product name
          { '$category.name$': { [Op.iLike]: `%${search}%` } } // category name
        ],
      }
      : {};

    const { count, rows } = await Product.findAndCountAll({
      where: whereClause,
      include: [
        { model: Category, attributes: ['name'], required: false }
      ],
      order: [['price', sort]],
      offset,
      limit,
      distinct: true, // important when joining
    });

    return res.status(200).json({
      totalRecords: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      data: rows,
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};


module.exports = { getProducts };


const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, { include: [{ model: Category }] });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json({ data: product });
  } catch (e) {
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params; // product id (UUID)
    const { name, price, categoryId } = req.body;
    const image = req.file ? req.file.filename : null;

    // 1️⃣ Validate input
    if (!name || !price || !categoryId) {
      return res.status(400).json({ message: 'Name, price, and category are required.' });
    }

    // 2️⃣ Find product
    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    // 3️⃣ Validate category existence
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }

    // 4️⃣ Update product fields
    product.name = name.trim();
    product.price = parseFloat(price);
    product.categoryId = categoryId;
    if (image) product.image = image;

    await product.save();

    // 5️⃣ Respond success
    return res.status(200).json({
      message: 'Product updated successfully.',
      product,
    });
  } catch (err) {
    console.error('Error updating product:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: 'product not found.' });
    }

    await product.destroy();

    return res.status(200).json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Error deleting category:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};

const bulkImport = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No Excel file uploaded.' });
    }

    // 1️⃣ Read Excel
    const filePath = req.file.path;
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    if (!rows.length) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: 'Excel file is empty.' });
    }

    let successCount = 0;
    let failedRows = [];

    for (const [index, row] of rows.entries()) {
      const { name, price, category } = row; // category here means category name

      if (!name || !price || !category) {
        failedRows.push({ row: index + 2, reason: 'Missing required fields' });
        continue;
      }

      // 2️⃣ Match category name to actual Category
      const categoryData = await Category.findOne({
        where: { name: category.trim() },
      });

      if (!categoryData) {
        failedRows.push({ row: index + 2, reason: `Category "${category}" not found` });
        continue;
      }

      // 3️⃣ Create Product
      try {
        await Product.create({
          name: name.trim(),
          price: parseFloat(price),
          categoryId: categoryData.id,
        });
        successCount++;
      } catch (err) {
        failedRows.push({
          row: index + 2,
          reason: err.message || 'Database error',
        });
      }
    }

    // 4️⃣ Cleanup temp file
    fs.unlinkSync(filePath);

    // 5️⃣ Respond with summary
    return res.json({
      message: 'Bulk import completed.',
      successCount,
      failedCount: failedRows.length,
      failedRows,
    });
  } catch (err) {
    console.error('Bulk import error:', err);
    return res.json({ message: 'Internal Server Error' });
  }
};

const generateProductReport = async (req, res) => {
  try {
    const sort = req.query.sort === 'desc' ? 'DESC' : 'ASC';
    const search = req.query.search ? req.query.search.trim() : '';

    const whereClause = search
      ? {
        [Product.sequelize.Op.or]: [
          { name: { [Product.sequelize.Op.iLike]: `%${search}%` } },
          { '$category.name$': { [Product.sequelize.Op.iLike]: `%${search}%` } },
        ],
      }
      : {};

    const products = await Product.findAll({
      include: [{ model: Category, attributes: ['name'] }],
      where: whereClause,
      order: [['price', sort]],
    });

    // 🧾 Create a workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Products Report');

    // ✨ Define columns
    worksheet.columns = [
      { header: 'Unique ID', key: 'uniqueId', width: 12 },
      { header: 'Product Name', key: 'name', width: 25 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Price ($)', key: 'price', width: 15 },
      { header: 'Image', key: 'image', width: 25 },
    ];

    // 🎨 Header styling
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF1E3A8A' }, // navy blue
    };

    // 🖼️ Add data rows with image embedding
    for (const [index, p] of products.entries()) {
      const rowNumber = index + 2;

      worksheet.addRow({
        uniqueId: p.uniqueId,
        name: p.name,
        category: p.category ? p.category.name : '—',
        price: p.price,
        image: '', // placeholder for image column
      });

      if (p.image) {
        try {
          const imagePath = path.join(__dirname, '..', 'uploads', p.image);
          const imageId = workbook.addImage({
            filename: imagePath,
            extension: path.extname(p.image).replace('.', ''),
          });

          // Place the image inside the corresponding row cell (E column)
          worksheet.addImage(imageId, {
            tl: { col: 4, row: rowNumber - 1 },
            ext: { width: 80, height: 80 },
          });

          worksheet.getRow(rowNumber).height = 65;
        } catch (err) {
          console.warn(`Image not found for product ${p.name}:`, err.message);
        }
      }
    }

    // 🧮 Add summary sheet
    const summary = workbook.addWorksheet('Summary');
    summary.columns = [
      { header: 'Category', key: 'category', width: 25 },
      { header: 'Product Count', key: 'count', width: 20 },
    ];

    // Group by category
    const categoryCount = {};
    products.forEach((p) => {
      const catName = p.category ? p.category.name : 'Uncategorized';
      categoryCount[catName] = (categoryCount[catName] || 0) + 1;
    });

    for (const [cat, count] of Object.entries(categoryCount)) {
      summary.addRow({ category: cat, count });
    }

    summary.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summary.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF15803D' }, // green
    };

    // 📤 Stream file as response (no timeout)
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=products_report.xlsx'
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Error generating product report:', err);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
};


module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  bulkImport,
  generateProductReport
};
