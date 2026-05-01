import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { assets } from "../assets/assets";
import toast from "react-hot-toast";

const Cart = () => {
  const [showAddress, setShowAddress] = useState(false);
  const {
    products,
    currency,
    cartItems,
    addToCart,
    removeFromCart,
    getCartCount,
    getCartAmount,
    navigate,
    user,
    axios,
    setCartItems,
  } = useAppContext();
  const [cartArray, setCartArray] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [paymentOption, setPaymentOption] = useState("COD");

  const getCart = () => {
    let tempArray = [];
    for (const key in cartItems) {
      const product = products.find((item) => item._id === key);
      if (product) {
        let p = { ...product };
        p.quantity = cartItems[key];
        if (p.quantity > 0) {
          tempArray.push(p);
        }
      }
    }
    setCartArray(tempArray);
  };

  const getUserAddress = async () => {
    try {
      const { data } = await axios.get("/api/address/get");
      if (data.success) {
        setAddresses(data.addresses);
        if (data.addresses.length > 0) {
          setSelectedAddress(data.addresses[0]);
        }
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (products.length > 0 && cartItems) {
      getCart();
    }
  }, [products, cartItems]);

  useEffect(() => {
    if (user) {
      getUserAddress();
    }
  }, [user]);

  const deleteItem = (itemId) => {
    let cartData = structuredClone(cartItems);
    delete cartData[itemId];
    setCartItems(cartData);
    toast.success("Removed from cart");
  };

  const placeOrder = async () => {
    try {
      if (!selectedAddress) {
        return toast.error("Please select an address");
      }

      const orderData = {
        userId: user._id,
        items: cartArray.map((item) => ({
          product: item._id,
          quantity: item.quantity,
        })),
        address: selectedAddress._id,
      };

      if (paymentOption === "COD") {
        const { data } = await axios.post("/api/order/cod", orderData);
        if (data.success) {
          toast.success(data.message);
          setCartItems({});
          navigate("/my-orders");
        } else {
          toast.error(data.message);
        }
      } else {
        const { data } = await axios.post("/api/order/stripe", orderData);
        if (data.success) {
          window.location.replace(data.url);
        } else {
          toast.error(data.message);
        }
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!products.length || !cartItems || getCartCount() === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <img src={assets.box_icon} className="w-24 h-24 mb-6 opacity-50 mix-blend-multiply" alt="Empty Cart" />
        <h2 className="text-2xl md:text-3xl font-semibold text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-md">Looks like you haven't added anything to your cart yet. Discover our fresh products and start shopping!</p>
        <button
          onClick={() => navigate("/products")}
          className="bg-primary hover:bg-primary-dull text-white px-8 py-3 rounded-full font-medium transition-colors shadow-sm cursor-pointer"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-10 mt-10 md:mt-16 mb-20 relative">
      <div className="flex-1 lg:max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-semibold text-gray-800">
            Shopping Cart <span className="text-lg md:text-xl text-gray-500 font-normal ml-2">({getCartCount()} Items)</span>
          </h1>
        </div>

        <div className="hidden md:grid grid-cols-[3fr_1fr_1fr_auto] gap-4 text-gray-500 text-sm uppercase tracking-wider font-semibold border-b border-gray-200 pb-4 mb-4">
          <p>Product Details</p>
          <p className="text-center">Quantity</p>
          <p className="text-center">Subtotal</p>
          <p className="text-right w-10"></p>
        </div>

        <div className="flex flex-col gap-6 md:gap-0">
          {cartArray.map((product, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-[3fr_1fr_1fr_auto] gap-4 items-center md:border-b border-gray-100 py-4 bg-white md:bg-transparent p-4 md:p-0 rounded-2xl md:rounded-none shadow-sm md:shadow-none border md:border-0 border-gray-100 relative"
            >
              <div className="flex items-center gap-4">
                <div
                  onClick={() => {
                    navigate(`/products/${product.category.toLowerCase()}/${product._id}`);
                    scrollTo(0, 0);
                  }}
                  className="cursor-pointer w-20 h-20 md:w-24 md:h-24 flex-shrink-0 bg-gray-50/50 rounded-xl flex items-center justify-center p-2 border border-gray-100/80 hover:shadow-sm transition-shadow"
                >
                  <img
                    className="max-w-full max-h-full object-contain mix-blend-multiply"
                    src={product.image[0]}
                    alt={product.name}
                  />
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-base md:text-lg hover:text-primary transition-colors cursor-pointer" onClick={() => navigate(`/products/${product.category.toLowerCase()}/${product._id}`)}>{product.name}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Unit: <span className="text-gray-700">{product.weight || "1 pc"}</span>
                  </p>
                  <p className="text-primary font-medium mt-1 md:hidden">
                    {currency}{product.offerPrice}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-start md:justify-center mt-2 md:mt-0">
                <div className="flex items-center justify-between w-28 h-10 bg-gray-50 border border-gray-200 rounded-lg overflow-hidden select-none">
                  <button
                    onClick={() => removeFromCart(product._id)}
                    className="flex-1 h-full flex items-center justify-center hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-medium text-gray-800 text-sm">
                    {cartItems[product._id]}
                  </span>
                  <button
                    onClick={() => addToCart(product._id)}
                    className="flex-1 h-full flex items-center justify-center hover:bg-gray-100 text-gray-600 transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <p className="hidden md:block text-center font-semibold text-gray-800 text-lg">
                {currency}{(product.offerPrice * product.quantity).toFixed(2)}
              </p>

              <div className="absolute md:static top-4 right-4 md:top-auto md:right-auto flex justify-end">
                <button
                  onClick={() => deleteItem(product._id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                  title="Remove item"
                >
                  <img className="w-5 h-5 opacity-60 hover:opacity-100" src={assets.remove_icon} alt="Remove" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-between items-center">
          <button
            onClick={() => {
              navigate("/products");
              scrollTo(0, 0);
            }}
            className="group flex items-center gap-2 text-gray-600 hover:text-primary font-medium transition-colors px-4 py-2 rounded-lg hover:bg-primary/5 cursor-pointer"
          >
            <img
              className="group-hover:-translate-x-1 transition opacity-60 group-hover:opacity-100 rotate-180 w-4 h-4"
              src={assets.arrow_right_icon_colored}
              alt="Back"
            />
            Continue Shopping
          </button>
        </div>
      </div>

      <div className="lg:w-[400px] w-full mt-8 lg:mt-0 shrink-0">
        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-6 md:p-8 sticky top-24">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Order Summary</h2>

          <div className="space-y-6">
            <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Delivery Address</p>
                <button
                  onClick={() => setShowAddress(!showAddress)}
                  className="text-primary text-sm font-medium hover:underline cursor-pointer"
                >
                  Change
                </button>
              </div>
              <p className="text-gray-700 text-sm leading-relaxed relative">
                {selectedAddress ? (
                  <>
                    <span className="font-medium block mb-1">{selectedAddress.firstName} {selectedAddress.lastName}</span>
                    {selectedAddress.street}, {selectedAddress.city}<br/>
                    {selectedAddress.state}, {selectedAddress.country} - {selectedAddress.zipcode}
                  </>
                ) : (
                  "No address selected"
                )}
              </p>

              {showAddress && (
                <div className="mt-3 bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden text-sm">
                  {addresses?.map((address, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setSelectedAddress(address);
                        setShowAddress(false);
                      }}
                      className={`p-3 cursor-pointer hover:bg-primary/5 border-b border-gray-100 last:border-0 ${selectedAddress?._id === address._id ? 'bg-primary/5 text-primary' : 'text-gray-600'}`}
                    >
                      <p className="font-medium truncate">{address.street}</p>
                      <p className="text-xs text-gray-500 truncate">{address.city}, {address.state}</p>
                    </div>
                  ))}
                  <div
                    onClick={() => navigate("/add-address")}
                    className="p-3 text-center text-primary font-medium hover:bg-primary/10 cursor-pointer transition-colors"
                  >
                    + Add New Address
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-50/80 p-4 rounded-xl border border-gray-100">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Payment Method</p>
              <select
                value={paymentOption}
                onChange={(e) => setPaymentOption(e.target.value)}
                className="w-full bg-white border border-gray-200 text-gray-700 rounded-lg px-4 py-2.5 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-shadow cursor-pointer"
              >
                <option value="COD">Cash On Delivery</option>
                <option value="Online">Online Payment (Stripe)</option>
              </select>
            </div>
          </div>

          <hr className="border-gray-100 my-6" />

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span className="font-medium text-gray-700">{currency}{getCartAmount().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Shipping Fee</span>
              <span className="font-medium text-green-600">Free</span>
            </div>
            <div className="flex justify-between text-gray-500">
              <span>Estimated Tax (2%)</span>
              <span className="font-medium text-gray-700">{currency}{((getCartAmount() * 2) / 100).toFixed(2)}</span>
            </div>
            
            <div className="pt-4 mt-4 border-t border-gray-100 flex justify-between items-center">
              <span className="text-base font-semibold text-gray-800">Total Amount</span>
              <span className="text-2xl font-bold text-primary">
                {currency}{(getCartAmount() + (getCartAmount() * 2) / 100).toFixed(2)}
              </span>
            </div>
          </div>

          <button
            onClick={placeOrder}
            className="w-full py-3.5 mt-8 bg-primary text-white rounded-xl font-semibold text-lg hover:bg-primary-dull transition-colors shadow-sm cursor-pointer"
          >
            {paymentOption === "COD" ? "Place Order" : "Proceed to Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
