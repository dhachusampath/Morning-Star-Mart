import React, { useState, useRef } from "react";
import AddProduct from "../Components/Products/ManageProducts/AddProduct";
import ManageProducts from "../Components/Products/ManageProducts/ManageProducts";

const ProductsPage = () => {
  const [refresh, setRefresh] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // 👉 Create reference to AddProduct section
  const addProductRef = useRef(null);

  const scrollToAddProduct = () => {
    if (addProductRef.current) {
      addProductRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <>
      {/* Attach ref here 👇 */}
      <div ref={addProductRef}>
        <AddProduct
          editingProduct={editingProduct}
          onSuccess={() => {
            setRefresh(!refresh);
            setEditingProduct(null);
          }}
        />
      </div>

      <ManageProducts
        key={refresh}
        onEdit={(product) => {
          setEditingProduct(product);

          // 👉 Smooth scroll to AddProduct section
          scrollToAddProduct();
        }}
      />
    </>
  );
};

export default ProductsPage;
