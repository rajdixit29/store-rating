import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from '../users/user.entity';
import { Store } from '../stores/store.entity';
import { Rating } from '../ratings/rating.entity';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private usersRepository: Repository<User>,
    @InjectRepository(Store) private storesRepository: Repository<Store>,
    @InjectRepository(Rating) private ratingsRepository: Repository<Rating>,
  ) {}

  async getDashboardStats() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.usersRepository.count(),
      this.storesRepository.count(),
      this.ratingsRepository.count(),
    ]);
    return { totalUsers, totalStores, totalRatings };
  }

  async createUser(dto: CreateUserDto) {
    const existing = await this.usersRepository.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const hashed = await bcrypt.hash(dto.password, 12);
    const user = this.usersRepository.create({ ...dto, password: hashed });
    const saved = await this.usersRepository.save(user);
    const { password, ...result } = saved;
    return result;
  }

  async getUsers(
    search?: string,
    role?: UserRole,
    sortBy: string = 'name',
    sortOrder: 'ASC' | 'DESC' = 'ASC',
  ) {
    const qb = this.usersRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.ownedStore', 'ownedStore')
      .leftJoinAndSelect('ownedStore.ratings', 'storeRatings');

    if (search) {
      qb.where(
        'user.name ILIKE :search OR user.email ILIKE :search OR user.address ILIKE :search',
        { search: `%${search}%` },
      );
    }
    if (role) qb.andWhere('user.role = :role', { role });

    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
    const field = validSortFields.includes(sortBy) ? sortBy : 'name';
    qb.orderBy(`user.${field}`, sortOrder);

    const users = await qb.getMany();
    return users.map((u) => {
      const { password, ...rest } = u;
      let avgRating = null;
      if (u.ownedStore && u.ownedStore.ratings?.length > 0) {
        avgRating = parseFloat(
          (u.ownedStore.ratings.reduce((s, r) => s + r.value, 0) / u.ownedStore.ratings.length).toFixed(2),
        );
      }
      return { ...rest, storeRating: avgRating };
    });
  }

  async getStores(
    search?: string,
    sortBy: string = 'name',
    sortOrder: 'ASC' | 'DESC' = 'ASC',
  ) {
    const qb = this.storesRepository
      .createQueryBuilder('store')
      .leftJoinAndSelect('store.ratings', 'rating');

    if (search) {
      qb.where(
        'store.name ILIKE :search OR store.email ILIKE :search OR store.address ILIKE :search',
        { search: `%${search}%` },
      );
    }

    const validSortFields = ['name', 'email', 'address'];
    const field = validSortFields.includes(sortBy) ? sortBy : 'name';
    qb.orderBy(`store.${field}`, sortOrder);

    const stores = await qb.getMany();
    return stores.map((s) => {
      const avgRating =
        s.ratings.length > 0
          ? parseFloat((s.ratings.reduce((sum, r) => sum + r.value, 0) / s.ratings.length).toFixed(2))
          : null;
      return {
        id: s.id,
        name: s.name,
        email: s.email,
        address: s.address,
        averageRating: avgRating,
        totalRatings: s.ratings.length,
      };
    });
  }

  async getUserDetail(id: string) {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['ownedStore', 'ownedStore.ratings'],
    });
    if (!user) throw new NotFoundException('User not found');
    const { password, ...rest } = user;
    let storeRating = null;
    if (user.ownedStore && user.ownedStore.ratings?.length > 0) {
      storeRating = parseFloat(
        (user.ownedStore.ratings.reduce((s, r) => s + r.value, 0) / user.ownedStore.ratings.length).toFixed(2),
      );
    }
    return { ...rest, storeRating };
  }
}
