module.exports = (sequelize, DataTypes) => {
    const Category = sequelize.define("category", {
        uniqueId: {
            type: DataTypes.STRING,
            unique: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
        {
            timestamps: true,
            paranoid: true,
            underscored: true,
        }
    );

    return Category;
};
