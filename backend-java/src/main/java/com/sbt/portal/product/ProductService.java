package com.sbt.portal.product;

import com.sbt.portal.common.ResourceNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {
  private final ProductRepository products;

  public ProductService(ProductRepository products) {
    this.products = products;
  }

  @Transactional(readOnly = true)
  public List<Product> list(String query, String status) {
    if (query != null && !query.isBlank()) {
      return products.findByNameContainingIgnoreCase(query.trim());
    }
    return products.findByStatusIgnoreCase(status == null || status.isBlank() ? "ACTIVE" : status);
  }

  @Transactional(readOnly = true)
  public Product get(UUID id) {
    return products.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
  }

  @Transactional
  public Product create(ProductController.ProductRequest request) {
    Product product = new Product();
    product.setOrganizationId(request.organizationId());
    product.setStoreId(request.storeId());
    product.setName(request.name().trim());
    product.setSku(request.sku().trim());
    product.setDescription(request.description());
    product.setPrice(request.price());
    product.setInventory(request.inventory());
    return products.save(product);
  }

  @Transactional
  public Product updateStatus(UUID id, String value) {
    Product product = get(id);
    product.setStatus(value.trim().toUpperCase());
    return products.save(product);
  }
}
