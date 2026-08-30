import React from "react";
import { UserRound } from "lucide-react";



const VehiclePanel = ({ setVehiclePanelOpen, setPanelOpen, setConfirmRidePanel, fare, selectVehicle }) => {
  const vehicles = [
    {
      image:
        "\pngwing.com.png",
      name: "UberGo",
      seats: 4,
      time: "2 mins away • 15:24",
      description: "Affordable, compact rides",
      price: fare?.car,
      vehicleType: "car",
    },
    {
      image:
        "https://tse2.mm.bing.net/th/id/OIP.F4Zfq-Q-ndmLz0zUIA8ACgAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
      name: "Moto",
      seats: 1,
      time: "3 mins away • 15:24",
      description: "Affordable motorcycle rides",
      price: fare?.motorcycle,
      vehicleType: "motorcycle",
    },

    {
      image:
        "\pngwing.com (2).png",
      name: "UberAuto",
      seats: 3,
      time: "2 mins away • 15:24",
      description: "Affordable auto rides",
      price: fare?.auto,
      vehicleType: "auto",
    },
  ];
  return (
    <div className="w-full max-w-md bg-white border rounded border-gray-100">

      <div
        onClick={() => {
          setPanelOpen(false);
          setVehiclePanelOpen(false);
        }}
        className="flex justify-center py-2">
        <i className="ri-arrow-down-wide-fill text-3xl text-gray-500 cursor-pointer"></i>
      </div>

      {vehicles.map((vehicle, index) => (
        <div
          onClick={() => {
            selectVehicle(vehicle.vehicleType);
            setConfirmRidePanel(true);
            setVehiclePanelOpen(false);
          }}
          key={index}
          className={`flex items-center justify-between px-4 py-4 mb-2 cursor-pointer  rounded-xl transition border border-gray-100 active:border-black`}

        >
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <img
              src={vehicle.image}
              alt={vehicle.name}
              className="w-16 h-16 object-contain"
            />

            <div>
              <div className="flex items-center gap-1">
                <h3 className="font-semibold text-xl">
                  {vehicle.name}
                </h3>

                <UserRound size={14} />

                <span className="text-sm">
                  {vehicle.seats}
                </span>
              </div>

              <p className="text-sm font-medium">
                {vehicle.time}
              </p>

              <p className="text-sm text-gray-500">
                {vehicle.description}
              </p>
            </div>
          </div>

          {/* Price */}
          <h2 className="font-semibold text-lg">
            {vehicle.price ? `₹${vehicle.price}` : 'Loading...'}
          </h2>
        </div>
      ))}
    </div>
  );
};

export default VehiclePanel;
