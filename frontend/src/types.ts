export interface Photo {
  id: string;
  filename: string;
  title?: string | null;
  description?: string | null;
  width: number;
  height: number;
  sizeBytes: number;
  mimeType: string;
  isFavorite: boolean;
  createdAt: string;
  takenAt?: string | null;
  cameraMake?: string | null;
  cameraModel?: string | null;
  albumId?: string | null;
  album?: Album | null;
  tags?: { tag: Tag }[];
}

export interface Album {
  id: string;
  name: string;
  description?: string | null;
  createdAt: string;
  _count?: { photos: number };
}

export interface Tag {
  id: string;
  name: string;
  _count?: { photos: number };
}

export interface PhotoListResponse {
  page: number;
  pageSize: number;
  total: number;
  items: Photo[];
}
