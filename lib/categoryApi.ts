
import { apiRequest } from "./api";

export type Category = {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    products: number;
  };
};

type CategoriesResponse = {
  categories: Category[];
};

type CategoryResponse = {
  category: Category;
  message?: string;
};

type MessageResponse = {
  message: string;
};

// Get all categories
export async function getCategories(): Promise<Category[]> {
  const data = await apiRequest<CategoriesResponse>("/categories");

  return data.categories;
}

// Get category by ID
export async function getCategoryById(
  id: string
): Promise<Category> {
  const data = await apiRequest<CategoryResponse>(
    `/categories/${id}`
  );

  return data.category;
}

// Create category
export async function createCategory(
  name: string
): Promise<Category> {
  const data = await apiRequest<CategoryResponse>("/categories", {
    method: "POST",
    body: JSON.stringify({ name }),
  });

  return data.category;
}

// Update category
export async function updateCategory(
  id: string,
  name: string
): Promise<Category> {
  const data = await apiRequest<CategoryResponse>(
    `/categories/${id}`,
    {
      method: "PUT",
      body: JSON.stringify({ name }),
    }
  );

  return data.category;
}

// Delete category
export async function deleteCategory(
  id: string
): Promise<string> {
  const data = await apiRequest<MessageResponse>(
    `/categories/${id}`,
    {
      method: "DELETE",
    }
  );

  return data.message;
}
