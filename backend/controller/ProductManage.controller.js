const Product = require('../models/Product');




exports.addProduct = async (req, res) => {
  try {

    const imageUrls = req.files ? req.files.map((file) => file.path) : [];

    const {
      name, productName,
      type, productType,
      shortDesc, shortDescription,
      detailedDesc, detailedDescription,
      usage, usageArea,
      status,
      specifications,
    } = req.body;

    let parsedSpecs = {};
    if (specifications) {
      try {
        parsedSpecs = typeof specifications === 'string'
          ? JSON.parse(specifications)
          : specifications;
      } catch (e) {
        console.error("Error parsing specifications:", e);
        parsedSpecs = {};
      }
    }

    const productId = `BRK-${Date.now()}`;

    const newProduct = new Product({
      productId,
      productName: productName || name,
      productType: productType || type,
      shortDescription: shortDescription || shortDesc,
      detailedDescription: detailedDescription || detailedDesc,
      usageArea: usageArea || usage,
      status: status || "Active",

      images: imageUrls,

      specifications: {
        strength: parsedSpecs.strength || req.body.strength || "",
        size: parsedSpecs.size || req.body.size || "",
        weight: parsedSpecs.weight || req.body.weight || "",
        waterAbsorption: parsedSpecs.waterAbsorption || req.body.waterAbsorption || ""
      }
    });

    const savedProduct = await newProduct.save();

    res.status(201).json({
      success: true,
      message: "Product added successfully with Cloudinary storage!",
      product: savedProduct
    });

  } catch (error) {
    console.error(" MongoDB Save Error:", error);
    res.status(400).json({
      success: false,
      message: "Failed to add product",
      error: error.message
    });
  }
};

exports.getProducts = async (req, res) => {
  try {

    const products = await Product.find()
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(products);
  } catch (error) {
    console.error("Fetch Error:", error);
    res.status(500).json({ error: "Could not fetch products from database" });
  }
};

// DELETE PRODUCT
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found in database"
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({
      success: false,
      error: "Internal Server Error during deletion"
    });
  }
};

// EDIT/UPDATE PRODUCT
exports.editProduct = async (req, res) => {
  try {
    const { id } = req.params;
    let specs = {};
    if (req.body.specifications) {
      try {
        specs = typeof req.body.specifications === 'string'
          ? JSON.parse(req.body.specifications)
          : req.body.specifications;
      } catch (e) {
        console.error("Specs parsing failed:", e);
      }
    }


    let existingImages = [];

    if (req.body.images) {
      existingImages = Array.isArray(req.body.images)
        ? req.body.images
        : [req.body.images];
    }

    const newImagePaths = req.files ? req.files.map(file => file.path) : [];

    const finalImages = [...existingImages, ...newImagePaths];

    const updateData = {
      productName: req.body.productName || req.body.name,
      productType: req.body.productType || req.body.type,
      usageArea: req.body.usageArea || req.body.application,
      shortDescription: req.body.shortDescription || req.body.shortDesc,
      detailedDescription: req.body.detailedDescription || req.body.detailedDesc,
      status: req.body.status,
      images: finalImages,
      specifications: {
        strength: specs.strength || req.body.strength,
        size: specs.size || req.body.size,
        weight: specs.weight || req.body.weight,
        waterAbsorption: specs.waterAbsorption || req.body.waterAbsorption
      }
    };

    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) delete updateData[key];
    });

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully!",
      product: updatedProduct
    });

  } catch (error) {
    console.error("Update Error:", error);
    res.status(400).json({
      success: false,
      error: "Failed to update product",
      details: error.message
    });
  }
};



exports.toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const newStatus = product.status === "Active" ? "Inactive" : "Active";
    product.status = newStatus;
const updatedProduct = await product.save();    
    res.status(200).json({
      success: true,
      product: updatedProduct
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).lean();

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      success: true,
      product: product 
    });
  } catch (error) {
    res.status(500).json({ message: "Error retrieving product", error: error.message });
  }
};