import { useState } from "react";
import Button from "./ui/Button";

const bagSizes = [
  { label: "1 lb", priceMultiplier: 1.25 },
  { label: "2 lb", priceMultiplier: 2.25 },
  { label: "5 lb", priceMultiplier: 4.5 },
];

const deliveryIntervals = [
  "Every 2 weeks",
  "Every 4 weeks",
  "Every 6 weeks",
  "Every 8 weeks",
];

export default function SubscriptionSelector({ products = [], addToCart }) {
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id ?? "");
  const [selectedBagSize, setSelectedBagSize] = useState(bagSizes[0].label);
  const [selectedInterval, setSelectedInterval] = useState(deliveryIntervals[1]);
  const [confirmation, setConfirmation] = useState("");

  const selectedProduct = products.find(
    (product) => product.id === Number(selectedProductId),
  );
  const selectedSize = bagSizes.find((size) => size.label === selectedBagSize);
  const pricePerDelivery = selectedProduct
    ? selectedProduct.price * selectedSize.priceMultiplier
    : 0;

  const addSubscription = () => {
    if (!selectedProduct || !selectedSize) return;

    addToCart({
      ...selectedProduct,
      id: `subscription-${selectedProduct.id}-${selectedBagSize.replace(/\s/g, "")}-${selectedInterval.replace(/\W/g, "").toLowerCase()}`,
      price: pricePerDelivery,
      subscription: {
        bagSize: selectedBagSize,
        deliveryInterval: selectedInterval,
      },
    });
    setConfirmation(
      `${selectedProduct.name}, ${selectedBagSize}, ${selectedInterval} added to cart.`,
    );
  };

  return (
    <div className="subscription-selector" aria-labelledby="subscription-title">
      <p className="subscription-eyebrow">Fresh coffee, on your schedule</p>
      <h2 className="subscription-title" id="subscription-title">
        Build your subscription
      </h2>
      <p className="subscription-intro">
        Choose your coffee, bag size, and delivery frequency. Prices are shown
        per delivery.
      </p>

      <div className="subscription-controls">
        <label className="subscription-field">
          <span>Coffee</span>
          <select
            value={selectedProductId}
            onChange={(event) => {
              setSelectedProductId(Number(event.target.value));
              setConfirmation("");
            }}
            disabled={!products.length}
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
        </label>

        <label className="subscription-field">
          <span>Bag size</span>
          <select
            value={selectedBagSize}
            onChange={(event) => {
              setSelectedBagSize(event.target.value);
              setConfirmation("");
            }}
          >
            {bagSizes.map((size) => (
              <option key={size.label} value={size.label}>
                {size.label}
              </option>
            ))}
          </select>
        </label>

        <label className="subscription-field">
          <span>Deliver every</span>
          <select
            value={selectedInterval}
            onChange={(event) => {
              setSelectedInterval(event.target.value);
              setConfirmation("");
            }}
          >
            {deliveryIntervals.map((interval) => (
              <option key={interval} value={interval}>
                {interval.replace("Every ", "")}
              </option>
            ))}
          </select>
        </label>
      </div>

      {selectedProduct ? (
        <p className="subscription-price" aria-live="polite">
          ${pricePerDelivery.toFixed(2)} per delivery
        </p>
      ) : (
        <p className="subscription-empty">No coffees are currently available.</p>
      )}

      <Button
        variant="accent"
        size="lg"
        onClick={addSubscription}
        disabled={!selectedProduct}
      >
        Add subscription to cart
      </Button>
      <p className="subscription-note">
        Recurring billing and delivery scheduling are not configured in checkout yet.
      </p>
      <p className="subscription-confirmation" role="status" aria-live="polite">
        {confirmation}
      </p>
    </div>
  );
}
