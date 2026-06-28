import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './rating.entity';
import { Store } from '../stores/store.entity';
import { User } from '../users/user.entity';
import { CreateRatingDto } from './dto/create-rating.dto';
import { UpdateRatingDto } from './dto/update-rating.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
  ) {}

  async create(userId: string, dto: CreateRatingDto) {
    const store = await this.storesRepository.findOne({ where: { id: dto.storeId } });
    if (!store) throw new NotFoundException('Store not found');

    const existing = await this.ratingsRepository.findOne({
      where: { user: { id: userId }, store: { id: dto.storeId } },
    });
    if (existing) throw new ConflictException('You have already rated this store');

    const rating = this.ratingsRepository.create({
      value: dto.value,
      user: { id: userId } as User,
      store: { id: dto.storeId } as Store,
    });
    return this.ratingsRepository.save(rating);
  }

  async update(userId: string, ratingId: string, dto: UpdateRatingDto) {
    const rating = await this.ratingsRepository.findOne({
      where: { id: ratingId },
      relations: ['user'],
    });
    if (!rating) throw new NotFoundException('Rating not found');
    if (rating.user.id !== userId) throw new ForbiddenException('Cannot modify this rating');

    rating.value = dto.value;
    return this.ratingsRepository.save(rating);
  }
}
