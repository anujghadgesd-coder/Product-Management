module.exports = (sequelize, DataTypes) => {
  const Product = sequelize.define("product", {
    uniqueId: {
      type: DataTypes.STRING,
      unique: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
    },
    price: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
  });

  return Product;
};
