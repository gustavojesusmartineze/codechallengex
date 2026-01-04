import axios from 'axios';

export class PostService {
  private static API_URL = 'https://jsonplaceholder.typicode.com';

  static async summary() {
    const response = await axios.get(`${this.API_URL}/posts`);

    if (response.status !== 200) {
      throw new Error('Failed to fetch post');
    }
  
    return response.data;
  }

  static async detail(id: Number) {
    const response = await axios.get(`${this.API_URL}/posts/${id}`);

    if (response.status !== 200) {
      throw new Error('Failed to fetch post');
    }

    return {
      id: response.data.id,
      prompt: response.data.title,
      source: 'External Provider'
    };
  }
}