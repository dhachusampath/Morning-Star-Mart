import React, { useState } from "react";
import AddProduct from "../Components/Products/ManageProducts/AddProduct";
import ManageProducts from "../Components/Products/ManageProducts/ManageProducts";

const ProductsPage = () => {
  const [refresh, setRefresh] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  return (
    <>
<AddProduct 
  editingProduct={editingProduct}
  onSuccess={() => {
    setRefresh(!refresh);
    setEditingProduct(null);
  }}
/>

<ManageProducts
  key={refresh}
  onEdit={(product) => setEditingProduct(product)}
/>
    </>
  );
};

export default ProductsPage;
