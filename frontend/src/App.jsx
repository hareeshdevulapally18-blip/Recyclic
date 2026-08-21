import { useState, useEffect } from "react";
import "./App.css";

import {
  APIProvider,
  Map,
  Marker,
} from "@vis.gl/react-google-maps";

function App() {
  // =========================
  // STATE
  // =========================
const [wasteRequests, setWasteRequests] = useState([]);
 const [wasteType, setWasteType] = useState("Plastic");
const [quantity, setQuantity] = useState("");
const [location, setLocation] = useState("");

const [mapCenter, setMapCenter] = useState({
  lat: 17.3850,
  lng: 78.4867,
});

const [locationLoading, setLocationLoading] = useState(false);

const [sourceName, setSourceName] = useState("");
const [message, setMessage] = useState("");

  const [vehicleCapacity, setVehicleCapacity] = useState(20);

  const [collectionCreated, setCollectionCreated] =
    useState(false);

  const [selectedRecycler, setSelectedRecycler] =
    useState(null);

  const [shipmentStatus, setShipmentStatus] =
    useState("Collection Scheduled");

  const [wasteEntries, setWasteEntries] =
    useState([]);

  const [searchTerm, setSearchTerm] = useState("");

  const [filterType, setFilterType] =
    useState("All");

  // =========================
  // LOAD WASTE FROM MONGODB
  // =========================

  useEffect(() => {
    const loadWaste = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:5000/api/waste"
        );

        const data = await response.json();

        if (data.success) {
          setWasteEntries(
            data.waste.map((entry) => ({
              id: entry._id,
              source: entry.source,
              type: entry.type,
              quantity: Number(entry.quantity),
              location: entry.location,
              status: entry.status,
            }))
          );
        }
      } catch (error) {
        console.error(
          "Error loading waste:",
          error
        );

        setMessage(
          "❌ Could not load waste from MongoDB."
        );
      }
    };

    loadWaste();
  }, []);

  // =========================
  // RECYCLERS
  // =========================

  const recyclers = [
    {
      id: 1,
      name: "Recycler A",
      location: "Hyderabad",
      distance: 6,
      wasteTypes: ["Plastic", "Paper"],
      capacity: 10,
      lat: 17.3850,
      lng: 78.4867,
    },

    {
      id: 2,
      name: "Recycler B",
      location: "Medchal",
      distance: 12,
      wasteTypes: [
        "Plastic",
        "Paper",
        "Metal",
      ],
      capacity: 500,
      lat: 17.6298,
      lng: 78.4814,
    },

    {
      id: 3,
      name: "Recycler C",
      location: "Secunderabad",
      distance: 18,
      wasteTypes: [
        "Plastic",
        "Flower",
        "Organic",
      ],
      capacity: 1000,
      lat: 17.4399,
      lng: 78.4983,
    },

    {
      id: 4,
      name: "Recycler D",
      location: "Hyderabad",
      distance: 25,
      wasteTypes: [
        "Plastic",
        "Paper",
        "Flower",
      ],
      capacity: 2000,
      lat: 17.4500,
      lng: 78.3800,
    },
  ];
  const findLocationOnMap = async (place) => {
  if (!place.trim()) {
    return;
  }

  setLocationLoading(true);

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        place
      )}&limit=1`
    );

    const data = await response.json();

    if (data.length === 0) {
      setMessage(`❌ Location "${place}" not found.`);
      return;
    }

    const latitude = Number(data[0].lat);
    const longitude = Number(data[0].lon);

    setMapCenter({
      lat: latitude,
      lng: longitude,
    });

    setMessage(
      `📍 Map moved to ${data[0].display_name}`
    );
  } catch (error) {
    console.error("Location search error:", error);

    setMessage(
      "❌ Could not find this location."
    );
  } finally {
    setLocationLoading(false);
  }
};

  // =========================
  // REGISTER WASTE
  // =========================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !sourceName ||
      !quantity ||
      !location
    ) {
      setMessage(
        "⚠️ Please fill in all fields."
      );
      return;
    }


    const newEntry = {
      source: sourceName,
      type: wasteType,
      quantity: Number(quantity),
      location: location,
      status: "Waiting for collection",
    };

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/waste",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify(newEntry),
        }
      );

      const data = await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Backend request failed"
        );
      }

      const savedWaste = data.waste;

      const formattedWaste = {
        id: savedWaste._id,
        source: savedWaste.source,
        type: savedWaste.type,
        quantity: Number(
          savedWaste.quantity
        ),
        location: savedWaste.location,
        status: savedWaste.status,
      };

      setWasteEntries((previous) => [
        ...previous,
        formattedWaste,
      ]);

      setMessage(
        `✅ ${quantity} kg of ${wasteType} registered from ${sourceName}`
      );

      setSourceName("");
      setQuantity("");
      setLocation("");

      setSelectedRecycler(null);
      setCollectionCreated(false);
      setShipmentStatus(
        "Collection Scheduled"
      );

    } catch (error) {
      console.error(
        "Error sending waste:",
        error
      );

      setMessage(
        "❌ Could not connect to the RecycLink backend."
      );
    }
  };

  // =========================
  // SELECT RECYCLER
  // =========================

  const selectRecycler = (recycler) => {
    setSelectedRecycler(recycler);

    setCollectionCreated(true);

    setShipmentStatus(
      "Collection Scheduled"
    );

    setMessage(
      `✅ ${recycler.name} selected for collection.`
    );
  };

  // =========================
  // SHIPMENT FUNCTIONS
  // =========================

  const dispatchShipment = () => {
    if (!selectedRecycler) {
      setMessage(
        "⚠️ Please select a recycler first."
      );
      return;
    }

    setShipmentStatus("Dispatched");

    setMessage(
      `🚚 Shipment dispatched to ${selectedRecycler.name}.`
    );
  };

  const startTransit = () => {
    setShipmentStatus("In Transit");

    setMessage(
      "🚛 Shipment is now in transit."
    );
  };

  const deliverShipment = () => {
    setShipmentStatus("Delivered");

    setMessage(
      "📦 Shipment delivered successfully."
    );
  };

  const recycleShipment = () => {
    setShipmentStatus("Recycled");

    setMessage(
      "♻️ Waste has been recycled successfully."
    );
  };
  // =========================
// REQUEST PICKUP
// =========================

const requestPickup = async (id) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/api/waste/${id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "Pickup Requested",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to request pickup"
      );
    }

    setWasteEntries((previous) =>
      previous.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: "Pickup Requested",
            }
          : entry
      )
    );

    setMessage(
      "🚚 Pickup requested successfully!"
    );

  } catch (error) {
    console.error(
      "Error requesting pickup:",
      error
    );

    setMessage(
      "❌ Could not request pickup."
    );
  }
};
const acceptPickup = async (id) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/api/waste/${id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "Collected",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to accept pickup"
      );
    }

    setWasteEntries((previous) =>
      previous.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: "Collected",
            }
          : entry
      )
    );

    setMessage(
      "✅ Pickup accepted successfully!"
    );

  } catch (error) {
    console.error(
      "Error accepting pickup:",
      error
    );

    setMessage(
      "❌ Could not accept pickup."
    );
  }
};
const completeRecycling = async (id) => {
  try {
    const response = await fetch(
      `http://127.0.0.1:5000/api/waste/${id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "recycled",
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Failed to complete recycling"
      );
    }

    setWasteEntries((previous) =>
      previous.map((entry) =>
        (entry.id || entry._id) === id
          ? {
              ...entry,
              status: "recycled",
            }
          : entry
      )
    );

    setMessage(
      "♻️ Waste recycling completed successfully!"
    );

  } catch (error) {
    console.error(
      "Error completing recycling:",
      error
    );

    setMessage(
      "❌ Could not complete recycling."
    );
  }
};



  // =========================
  // FILTER WASTE
  // =========================

  const filteredWaste = wasteEntries.filter(
    (entry) => {
      const matchesSearch =
        entry.source
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          ) ||
        entry.location
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          );

      const matchesType =
        filterType === "All" ||
        entry.type === filterType;

      return (
        matchesSearch &&
        matchesType
      );
    }
  );

  // =========================
  // GOOGLE MAP API KEY
  // =========================

  const googleMapsApiKey =
    import.meta.env
      .VITE_GOOGLE_MAPS_API_KEY;

  // =========================
// RETURN
// =========================

return (
  <div className="app">

    {/* =========================
        REGISTER WASTE
    ========================= */}

    <section className="card">

      <h2>♻️ Register Waste</h2>

      <form onSubmit={handleSubmit}>

        <input
          type="text"
          placeholder="Source name"
          value={sourceName}
          onChange={(e) =>
            setSourceName(e.target.value)
          }
        />

        <select
          value={wasteType}
          onChange={(e) =>
            setWasteType(e.target.value)
          }
        >
          <option value="Plastic">Plastic</option>
          <option value="Paper">Paper</option>
          <option value="Metal">Metal</option>
          <option value="Flower">Flower</option>
          <option value="Organic">Organic</option>
        </select>

        <input
          type="number"
          placeholder="Quantity (kg)"
          value={quantity}
          onChange={(e) =>
            setQuantity(e.target.value)
          }
        />

        <input
          type="text"
          placeholder="Location"
          value={location}
          onChange={(e) =>
            setLocation(e.target.value)
          }
        />

        <button type="submit">
          Register Waste
        </button>

      </form>

      {message && (
        <p>{message}</p>
      )}

    </section>


    {/* =========================
        LOCATION MAP
    ========================= */}

    <section className="card">

      <h2>📍 Waste Location</h2>

      <div style={{ display: "flex", gap: "10px" }}>

        <input
          type="text"
          placeholder="Search location"
          value={location}
          onChange={(e) =>
            setLocation(e.target.value)
          }
        />

        <button
          type="button"
          onClick={() =>
            findLocationOnMap(location)
          }
          disabled={locationLoading}
        >
          {locationLoading
            ? "Searching..."
            : "Find Location"}
        </button>

      </div>

      <div
        style={{
          width: "100%",
          height: "400px",
          marginTop: "20px",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >

        {googleMapsApiKey ? (

          <APIProvider apiKey={googleMapsApiKey}>

            <Map
              center={mapCenter}
              defaultZoom={11}
              style={{
                width: "100%",
                height: "100%",
              }}
            >

              {recyclers.map((recycler) => (

                <Marker
                  key={recycler.id}
                  position={{
                    lat: recycler.lat,
                    lng: recycler.lng,
                  }}
                  title={recycler.name}
                />

              ))}

            </Map>

          </APIProvider>

        ) : (

          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <p>
              🗺️ Google Maps API key not configured.
            </p>
          </div>

        )}

      </div>

    </section>


    {/* =========================
    AVAILABLE RECYCLERS
========================= */}

<section className="card">

  <h2>♻️ Available Recyclers</h2>

  <div className="recycler-list">

    {recyclers.map((recycler) => (
      <div
        className="recycler-card"
        key={recycler.id}
      >

        <h3>{recycler.name}</h3>

        <p>📍 {recycler.location}</p>

        <p>📏 {recycler.distance} km</p>

        <p>♻️ Waste Types:</p>

        <p>
          {recycler.wasteTypes.join(", ")}
        </p>

        <p>
          📦 Capacity: {recycler.capacity} kg
        </p>

        <button
          type="button"
          className="collection-button"
          onClick={() => selectRecycler(recycler)}
        >
          Select Recycler
        </button>

      </div>
    ))}

  </div>

</section>


    {/* =========================
        SELECTED RECYCLER
    ========================= */}

    {selectedRecycler && (

      <section className="card">

        <h2>✅ Selected Recycler</h2>

        <h3>
          {selectedRecycler.name}
        </h3>

        <p>
          📍 {selectedRecycler.location}
        </p>

        <p>
          📏 {selectedRecycler.distance} km
        </p>

        <p>
          ♻️ Waste Types:
          {" "}
          {selectedRecycler.wasteTypes.join(", ")}
        </p>

        <p>
          📦 Capacity:
          {" "}
          {selectedRecycler.capacity} kg
        </p>

        <hr />

        <h3>
          🚚 Shipment Status
        </h3>

        <p>
          <strong>
            {shipmentStatus}
          </strong>
        </p>


        {/* =========================
            SHIPMENT BUTTONS
        ========================= */}

        {shipmentStatus ===
          "Collection Scheduled" && (

          <button
            type="button"
            onClick={dispatchShipment}
          >
            🚚 Dispatch Shipment
          </button>

        )}


        {shipmentStatus === "Dispatched" && (

          <button
            type="button"
            onClick={startTransit}
          >
            🚛 Start Transit
          </button>

        )}


        {shipmentStatus === "In Transit" && (

          <button
            type="button"
            onClick={deliverShipment}
          >
            📦 Mark as Delivered
          </button>

        )}


        {shipmentStatus === "Delivered" && (

          <button
            type="button"
            onClick={recycleShipment}
          >
            ♻️ Mark as Recycled
          </button>

        )}


        {shipmentStatus === "Recycled" && (

          <p>
            🎉 Waste recycling completed successfully!
          </p>

        )}

      </section>

    )}


    {/* =========================
        WASTE RECORDS
    ========================= */}

    <section className="card">

      <h2>📋 Waste Records</h2>

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom: "20px",
        }}
      >

        <input
          type="text"
          placeholder="Search source or location"
          value={searchTerm}
          onChange={(e) =>
            setSearchTerm(e.target.value)
          }
        />

        <select
          value={filterType}
          onChange={(e) =>
            setFilterType(e.target.value)
          }
        >

          <option value="All">
            All
          </option>

          <option value="Plastic">
            Plastic
          </option>

          <option value="Paper">
            Paper
          </option>

          <option value="Metal">
            Metal
          </option>

          <option value="Flower">
            Flower
          </option>

          <option value="Organic">
            Organic
          </option>

        </select>

      </div>

{filteredWaste.length === 0 ? (

  <p>
    No waste records found.
  </p>

) : (

  filteredWaste.map((entry) => (
    <div
      key={entry.id}
      className="recycler-card"
    >

      <h3>{entry.source}</h3>

      <p>♻️ Type: {entry.type}</p>

      <p>⚖️ Quantity: {entry.quantity} kg</p>

      <p>📍 Location: {entry.location}</p>

      <p>📦 Status: {entry.status}</p>

      {entry.status === "Waiting for collection" && (
        <button
          type="button"
          className="collection-button"
          onClick={() => requestPickup(entry.id)}
        >
          🚚 Request Pickup
        </button>
      )}
      {entry.status === "Pickup Requested" && (
  <button
    type="button"
    className="collection-button"
    onClick={() => acceptPickup(entry.id)}
  >
    ✅ Accept Pickup
  </button>
)}
{entry.status === "Collected" && (
  <button
    type="button"
    className="collection-button"
    onClick={() => completeRecycling(entry._id || entry.id)}
  >
    ♻️ Complete Recycling
  </button>
)}

    </div>
    
  ))

)}

</section>
</div>
);
}

export default App;