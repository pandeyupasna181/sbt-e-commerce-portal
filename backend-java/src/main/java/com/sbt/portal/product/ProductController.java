package com.sbt.portal.product;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
public class ProductController {
  private final ProductService productService;

  public ProductController(ProductService productService) {
    this.productService = productService;
  }

  public record ProductRequest(
      @NotNull UUID organizationId,
      UUID storeId,
      @NotBlank String name,
      @NotBlank String sku,
      String description,
      @NotNull @Positive BigDecimal price,
      @Min(0) int inventory) {}

  @GetMapping
  public List<Product> list(
      @RequestParam(required = false) String q,
      @RequestParam(required = false, defaultValue = "ACTIVE") String status) {
    return productService.list(q, status);
  }

  @GetMapping("/{id}")
  public Product get(@PathVariable UUID id) {
    return productService.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public Product create(@Valid @RequestBody ProductRequest request) {
    return productService.create(request);
  }

  @PatchMapping("/{id}/status")
  public Product status(@PathVariable UUID id, @RequestParam @NotBlank String value) {
    return productService.updateStatus(id, value);
  }
}
