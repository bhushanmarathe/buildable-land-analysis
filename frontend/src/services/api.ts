import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

export const getBuildable = async (parcelIdx = 0) => {
  const response = await axios.get(
    `${API_URL}/buildable`,

    {
      params: {
        parcel_idx: parcelIdx,
      },
    },
  );

  return response.data;
};

export const applyEdit = async (
  parcelIdx: number,

  polygon: any,

  mode: "exclude" | "restore",
) => {
  const response = await axios.post(
    `${API_URL}/edit`,

    {
      parcel_idx: parcelIdx,

      polygon,

      mode,
    },
  );

  return response.data;
};
