import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./products.css";

const API = "http://127.0.0.1:8000";
const ITEMS_PER_PAGE = 8;

function Products() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  /* ================= STATE ================= */
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);

  /* ================= FETCH PRODUCTS ================= */
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API}/products/`);
        if (!res.ok) throw new Error("Failed to fetch products");

        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  /* ================= FILTER LOGIC ================= */
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesMin =
        minPrice === "" || product.price >= Number(minPrice);

      const matchesMax =
        maxPrice === "" || product.price <= Number(maxPrice);

      return matchesSearch && matchesMin && matchesMax;
    });
  }, [products, search, minPrice, maxPrice]);

  /* ================= PAGINATION LOGIC ================= */
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  /* ================= ADD TO CART ================= */
  const addToCart = async (productId) => {
    try {
      const res = await fetch(
        `${API}/cart/add/${productId}?quantity=1`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error("Add to cart failed");

      window.dispatchEvent(new Event("cartUpdated"));
      navigate("/cart");
    } catch (error) {
      console.error("Cart error:", error);
      alert("Please login first");
      navigate("/");
    }
  };

  /* ================= UI ================= */
  return (
    <div className="products-page">
      <h1>Products</h1>

      {/* ================= FILTER BAR ================= */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />

        <input
          type="number"
          placeholder="Min price"
          value={minPrice}
          onChange={(e) => {
            setMinPrice(e.target.value);
            setCurrentPage(1);
          }}
        />

        <input
          type="number"
          placeholder="Max price"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {/* ================= PRODUCTS GRID ================= */}
      {loading ? (
        <p>Loading products...</p>
      ) : paginatedProducts.length === 0 ? (
        <p>No products found</p>
      ) : (
        <div className="products-grid">
          {paginatedProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <img
                src={
                  product.image_url ||
                  "https://via.placeholder.com/300"
                }
                alt={product.name}
              />

              <h3>{product.name}</h3>
              <p className="price">₹{product.price}</p>

              <button onClick={() => addToCart(product.id)}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ================= PAGINATION ================= */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
          >
            Prev
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Products;