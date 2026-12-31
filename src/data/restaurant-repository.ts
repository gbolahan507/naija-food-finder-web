import type { Restaurant } from "@/lib/types";
import { SEED_RESTAURANTS } from "./seed";

/** Pages depend on this interface, not on where the data lives. */
export interface RestaurantRepository {
  getAll(): Promise<Restaurant[]>;
  getById(id: string): Promise<Restaurant | null>;
}

const seedRepository: RestaurantRepository = {
  getAll: async () => SEED_RESTAURANTS,
  getById: async (id) => SEED_RESTAURANTS.find((r) => r.id === id) ?? null,
};

/** To move to Firestore, write another implementation and swap it here. */
export const restaurantRepository: RestaurantRepository = seedRepository;
