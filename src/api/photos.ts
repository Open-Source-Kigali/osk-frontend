import type { ApiPhoto } from "@/types";
import { apiGet } from "./client";

export const fetchPhotos = () => apiGet<ApiPhoto[]>("/photos");
