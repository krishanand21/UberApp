import React from "react";
import { MapPin } from "lucide-react";

const LocationSearchPanel = ({
  setPanelOpen,
  suggestions,
  onSuggestionClick,
}) => {
  return (
    <div className="w-full max-w-md bg-white rounded-xl overflow-hidden border border-gray-100">
      {suggestions.map((suggestion) => (
        <div
          key={suggestion.place_id}
          onClick={() => {
            onSuggestionClick(suggestion);
          }}
          className="flex items-start gap-4 px-4 py-4 border-b border-gray-50 hover:bg-gray-900 active:border-black cursor-pointer transition"
        >
          <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100 text-gray-700 shrink-0">
            <MapPin size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 line-clamp-1">
              {suggestion.display_name}
            </h3>
          </div>
        </div>
      ))}

      {suggestions.length === 0 && (
        <p className="px-4 py-4 text-sm text-gray-500">
          Enter at least 3 characters to search for a location.
        </p>
      )}
    </div>
  );
};

export default LocationSearchPanel;