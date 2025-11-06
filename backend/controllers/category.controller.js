const db = require("../index");
const Category = db.Category;
const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');

const createCategory = async (req, res) => {
    try {
        const { name } = req.body;

        // 1️⃣ Validate input
        if (!name || name.trim() === '') {
            return res.status(400).json({ message: 'Category name is required.' });
        }

        const existing = await Category.findOne({ where: { name } });
        if (existing) {
            return res.status(409).json({ message: 'Category name already exists.' });
        }

        const category = await Category.create({
            uniqueId: uuidv4(),
            name: name.trim(),
        });

        // 4️⃣ Respond success
        return res.status(201).json({
            message: 'Category created successfully.',
            category: {
                id: category.id,
                name: category.name,
            },
        });
    }
    catch (err) {
        return res.status(500).json({ message: 'Internal Server Error' });

    }
}

const getCategories = async (req, res) => {
    try{
        const categories = await Category.findAll({
            order: [['createdAt', 'DESC']],
        });
        
        return res.json({success : true, data : categories});
    }
    catch(err){
        return res.json({ message: 'Internal Server Error' });
    }
}

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        if (!name || name.trim() === '') {
            return res.status(400).json({ message: 'Category name is required.' });
        }

        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found.' });
        }

        const existing = await Category.findOne({ where: { name, id: { [Op.ne]: id } } });
        if (existing) {
            return res.status(409).json({ message: 'Another category with this name already exists.' });
        }

        category.name = name.trim();
        await category.save();

        return res.status(200).json({
            message: 'Category updated successfully.',
            category,
        });
    } catch (err) {
        console.error('Error updating category:', err);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};


const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ message: 'Category not found.' });
        }

        await category.destroy();

        return res.status(200).json({ message: 'Category deleted successfully.' });
    } catch (err) {
        console.error('Error deleting category:', err);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
};
module.exports = {
    createCategory,
    getCategories,
    updateCategory,
    deleteCategory
}
