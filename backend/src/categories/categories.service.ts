import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../entities/category.entity';

@Injectable()
export class CategoriesService implements OnModuleInit {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async onModuleInit() {
    await this.seedCategories();
  }

  private async seedCategories() {
    const count = await this.categoriesRepository.count();
    if (count > 0) return;

    const categories = [
      { name: 'Science', icon: '🔬', color: '#00b894' },
      { name: 'History', icon: '📜', color: '#fdcb6e' },
      { name: 'Programming', icon: '💻', color: '#6c5ce7' },
      { name: 'Sports', icon: '⚽', color: '#e17055' },
      { name: 'General Knowledge', icon: '🧠', color: '#0984e3' },
      { name: 'Mathematics', icon: '📐', color: '#e84393' },
      { name: 'Geography', icon: '🌍', color: '#00cec9' },
      { name: 'Entertainment', icon: '🎬', color: '#fd79a8' },
    ];

    for (const cat of categories) {
      const category = this.categoriesRepository.create(cat);
      await this.categoriesRepository.save(category);
    }
  }

  async findAll() {
    return this.categoriesRepository.find();
  }

  async findById(id: number) {
    return this.categoriesRepository.findOne({ where: { id } });
  }
}
