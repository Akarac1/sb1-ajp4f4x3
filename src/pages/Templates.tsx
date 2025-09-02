import React, { useState } from 'react';
import Layout from '../components/Layout/Layout';
import { Search, Filter, Plus, Star, Download, Eye, Copy, Edit } from 'lucide-react';

const templates = [
  {
    id: 1,
    name: 'Customer Support Agent',
    description: 'Handle customer inquiries, support tickets, and provide helpful assistance',
    category: 'Customer Service',
    rating: 4.8,
    downloads: 1247,
    author: 'TDG Team',
    tags: ['Support', 'Chat', 'Tickets'],
    featured: true
  },
  {
    id: 2,
    name: 'Sales Assistant',
    description: 'Qualify leads, schedule meetings, and assist with sales processes',
    category: 'Sales',
    rating: 4.6,
    downloads: 892,
    author: 'TDG Team',
    tags: ['Sales', 'Leads', 'CRM'],
    featured: true
  },
  {
    id: 3,
    name: 'Documentation Helper',
    description: 'Answer questions about product documentation and provide guidance',
    category: 'Documentation',
    rating: 4.7,
    downloads: 634,
    author: 'Community',
    tags: ['Docs', 'Help', 'Guide'],
    featured: false
  },
  {
    id: 4,
    name: 'Code Review Assistant',
    description: 'Review code, suggest improvements, and ensure best practices',
    category: 'Development',
    rating: 4.9,
    downloads: 456,
    author: 'Dev Team',
    tags: ['Code', 'Review', 'Quality'],
    featured: false
  },
  {
    id: 5,
    name: 'Content Creator',
    description: 'Generate blog posts, social media content, and marketing materials',
    category: 'Marketing',
    rating: 4.5,
    downloads: 789,
    author: 'Marketing Team',
    tags: ['Content', 'Blog', 'Social'],
    featured: false
  },
  {
    id: 6,
    name: 'Data Analyst',
    description: 'Analyze data, generate reports, and provide insights',
    category: 'Analytics',
    rating: 4.4,
    downloads: 321,
    author: 'Data Team',
    tags: ['Data', 'Analytics', 'Reports'],
    featured: false
  }
];

const categories = ['All', 'Customer Service', 'Sales', 'Documentation', 'Development', 'Marketing', 'Analytics'];

export default function Templates() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showFeaturedOnly, setShowFeaturedOnly] = useState(false);

  const breadcrumbs = [
    { name: 'Dashboard' },
    { name: 'Templates' }
  ];

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'All' || template.category === selectedCategory;
    const matchesFeatured = !showFeaturedOnly || template.featured;
    
    return matchesSearch && matchesCategory && matchesFeatured;
  });

  const getRatingStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />);
    }
    
    if (hasHalfStar) {
      stars.push(<Star key="half" className="h-4 w-4 fill-yellow-400 text-yellow-400 opacity-50" />);
    }
    
    const remainingStars = 5 - Math.ceil(rating);
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="h-4 w-4 text-gray-300" />);
    }
    
    return stars;
  };

  return (
    <Layout breadcrumbs={breadcrumbs}>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agent Templates</h1>
          <p className="text-gray-600">Browse and use pre-built agent templates to get started quickly</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
          <Plus className="h-4 w-4 mr-2" />
          Create Template
        </button>
      </div>

      {/* Filters */}
      <div className="mb-8 bg-white rounded-lg border border-gray-200 shadow-sm p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center space-x-4">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showFeaturedOnly}
                onChange={(e) => setShowFeaturedOnly(e.target.checked)}
                className="rounded border-gray-300 text-red-600 focus:ring-red-500"
              />
              <span className="ml-2 text-sm text-gray-700">Featured only</span>
            </label>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div key={template.id} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            {/* Template Header */}
            <div className="p-6 pb-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{template.name}</h3>
                    {template.featured && (
                      <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                  
                  {/* Rating */}
                  <div className="flex items-center mb-2">
                    <div className="flex items-center mr-2">
                      {getRatingStars(template.rating)}
                    </div>
                    <span className="text-sm text-gray-600">{template.rating}</span>
                    <span className="text-sm text-gray-400 ml-2">({template.downloads} downloads)</span>
                  </div>
                  
                  {/* Author */}
                  <p className="text-xs text-gray-500 mb-3">by {template.author}</p>
                  
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {template.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Template Actions */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">{template.category}</span>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Eye className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Copy className="h-4 w-4" />
                </button>
                <button className="flex items-center px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm">
                  <Download className="h-3 w-3 mr-1" />
                  Use
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
            <Search className="h-6 w-6 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-500 mb-4">Try adjusting your search or filter criteria</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
              setShowFeaturedOnly(false);
            }}
            className="text-red-600 hover:text-red-700 font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}
    </Layout>
  );
}