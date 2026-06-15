import React from "react";
import {
  MapPin,
  Plane,
  Bed,
  MapPinned,
} from "lucide-react";

const locations = [
  {
    icon: <Plane size={20} />,
    title: "Kempegowda International Airport",
    address:
      "KIAL Rd, Devanahalli, Bengaluru, Karnataka",
  },
  {
    icon: <MapPin size={20} />,
    title: "Phoenix Marketcity",
    address:
      "Whitefield Rd, Devasandra Industrial Estate, Mahadevapura, Bengaluru, Karnataka",
  },
  {
    icon: <MapPin size={20} />,
    title: "Salarpuria Aura Block B",
    address:
      "BLOCK-B, TOUCH STONE, Chandana, Kadabeesanahalli, Bengaluru, Karnataka",
  },
  {
    icon: <Bed size={20} />,
    title: "Sheraton Grand Bengaluru Whitefield",
    address:
      "Prestige Shantiniketan Hoodi, Whitefield, Bengaluru, Karnataka",
  },
  {
    icon: <MapPin size={20} />,
    title: "KSR Bengaluru City Junction",
    address:
      "M.G. Railway Colony, Majestic, Bengaluru, Karnataka",
  },
];

const LocationSearchPanel = ({
  setVehiclePanelOpen,
  setPanelOpen,
}) => {
  return (
    <div onClick={() => {
      setPanelOpen(false);
      setVehiclePanelOpen(true);
    }} 
    className="w-full max-w-md bg-white rounded-xl overflow-hidden border border-gray-100 ">
      {locations.map((location, index) => (
        <div
          key={index}
          className="flex items-start gap-4 px-4 py-4 border-b border-gray-50 hover:bg-gray-900 active:border-black cursor-pointer transition"
        >
          <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100 text-gray-700 shrink-0">
            {location.icon}
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 line-clamp-1">
              {location.title}
            </h3>

            <p className="text-sm text-gray-600 mt-1">
              {location.address}
            </p>
          </div>
        </div>
      ))}

      <div className="flex items-center gap-4 px-4 py-4 hover:bg-gray-50 cursor-pointer transition">
        <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100 text-gray-700">
          <MapPinned size={20} />
        </div>

        <span className="font-medium text-gray-900">
          Set location on map
        </span>
      </div>
    </div>
  );
};

export default LocationSearchPanel;