import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './store.entity';
import { Rating } from '../ratings/rating.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { User } from '../users/user.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async findAll(search?: string, sortBy?: string, sortOrder?: 'ASC' | 'DESC', userId?: string) {
    const qb = this.storesRepository
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.ratings', 'rating')
      .leftJoinAndSelect('rating.user', 'ratingUser');

    if (search) {
      qb.where('store.name ILIKE :search OR store.address ILIKE :search', {
        search: `%${search}%`,
      });
    }

    const stores = await qb.getMany();

    return stores.map((store) => {
      const avgRating =
        store.ratings.length > 0
          ? store.ratings.reduce((sum, r) => sum + r.value, 0) / store.ratings.length
          : null;

      const userRating = userId
        ? store.ratings.find((r) => r.user?.id === userId)
        : null;

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: avgRating ? parseFloat(avgRating.toFixed(2)) : null,
        userRating: userRating ? userRating.value : null,
        ratingId: userRating ? userRating.id : null,
        totalRatings: store.ratings.length,
      };
    });
  }

  async findOne(id: string) {
    const store = await this.storesRepository.findOne({
      where: { id },
      relations: ['ratings', 'ratings.user', 'owner'],
    });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async create(dto: CreateStoreDto) {
    const store = this.storesRepository.create({
      name: dto.name,
      email: dto.email,
      address: dto.address,
    });

    if (dto.ownerId) {
      const owner = await this.usersRepository.findOne({ where: { id: dto.ownerId } });
      if (owner) store.owner = owner;
    }

    return this.storesRepository.save(store);
  }

  async getOwnerDashboard(ownerId: string) {
    const store = await this.storesRepository.findOne({
      where: { owner: { id: ownerId } },
      relations: ['ratings', 'ratings.user'],
    });

    if (!store) throw new NotFoundException('No store found for this owner');

    const avgRating =
      store.ratings.length > 0
        ? store.ratings.reduce((sum, r) => sum + r.value, 0) / store.ratings.length
        : null;

    return {
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        averageRating: avgRating ? parseFloat(avgRating.toFixed(2)) : null,
      },
      ratings: store.ratings.map((r) => ({
        id: r.id,
        value: r.value,
        user: { id: r.user.id, name: r.user.name, email: r.user.email },
        createdAt: r.createdAt,
      })),
    };
  }
}
