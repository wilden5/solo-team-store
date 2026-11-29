import domHelper from './utils/dom-helper.ts';
import { renderAboutUsPage } from './ui/pages/about-us.ts';
import { renderHeader } from './ui/components/header.ts';
import type { Product, ProductStatus } from './types/product.ts';
import { fetchAllProducts } from './api/products.ts';
import { renderCatalogPage } from './ui/pages/catalog.ts';
import { FALLBACK_PRODUCTS } from './mocks/fallback-products.ts';
import { renderCartPage } from './ui/pages/cart.ts';
import type { CartItem } from './types/cart.ts';
import { addToCart, removeFromCart } from './core/cart.ts';
import {
  filterByPrice,
  filterProducts,
  filterProductsByCategory,
  type SortOrder,
  sortProducts,
} from './core/filters.ts';
import { loadCart, saveCart } from './core/storage.ts';

export class App {
  private readonly root: HTMLElement;
  private readonly mainContainer: HTMLElement;
  private readonly headerElement: HTMLElement;
  private products: Product[] = [];
  private productsStatus: ProductStatus = 'loading';
  private errorMessage: string | null = null;
  private currentRoute: string = '';
  private cartItems: CartItem[] = loadCart();
  private appliedPromoCode: string | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    this.mainContainer = domHelper.createElement('main', { className: 'main' });
    this.headerElement = renderHeader((route: string) => this.navigate(route));
  }

  public async init(): Promise<void> {
    domHelper.appendChildToElement(this.root, this.headerElement);
    domHelper.appendChildToElement(this.root, this.mainContainer);

    this.navigate('about');

    await this.loadProducts();
  }

  public navigate(route: string): void {
    this.currentRoute = route;

    switch (route) {
      case 'about':
        this.renderPage(renderAboutUsPage((route: string) => this.navigate(route)));
        break;
      case 'catalog':
        this.renderPage(
          renderCatalogPage(
            this.productsStatus,
            this.products,
            this.errorMessage,
            () => this.loadProducts(),
            (product: Product) => {
              this.cartItems = addToCart(this.cartItems, product);
              saveCart(this.cartItems);
            },
            (query: string) => filterProducts(this.products, query),
            (category: string) => filterProductsByCategory(this.products, category),
            (from: string, to: string) => filterByPrice(this.products, from, to),
            (sortOrder: SortOrder) => sortProducts(this.products, sortOrder),
          ),
        );
        break;
      case 'cart':
        this.renderPage(
          renderCartPage(
            this.cartItems,
            this.appliedPromoCode,
            (item: CartItem) => this.handleRemoveItem(item),
            (code: string) => (this.appliedPromoCode = code),
            () => saveCart(this.cartItems),
          ),
        );
        break;
      default:
        this.renderPage(renderAboutUsPage((route: string) => this.navigate(route)));
    }

    this.updateActiveNavButton(route);
  }

  private renderPage(pageElement: HTMLElement): void {
    this.mainContainer.innerHTML = '';
    domHelper.appendChildToElement(this.mainContainer, pageElement);
  }

  private updateActiveNavButton(currentRoute: string): void {
    const buttons = this.headerElement.querySelectorAll<HTMLButtonElement>('.header-nav-button');

    buttons.forEach((button) => {
      button.classList.toggle('active', button.dataset.route === currentRoute);
    });
  }

  private async loadProducts(): Promise<void> {
    this.productsStatus = 'loading';
    this.errorMessage = null;
    this.refreshCatalogIfActive();

    try {
      this.products = await fetchAllProducts();
      this.productsStatus = 'loaded';
    } catch (error) {
      this.productsStatus = 'error';
      this.errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.products = FALLBACK_PRODUCTS;
    } finally {
      this.refreshCatalogIfActive();
    }
  }

  private refreshCatalogIfActive(): void {
    if (this.currentRoute === 'catalog') {
      this.navigate('catalog');
    }
  }

  private handleRemoveItem(itemToRemove: CartItem): CartItem[] {
    this.cartItems = removeFromCart(itemToRemove, this.cartItems);
    saveCart(this.cartItems);
    return this.cartItems;
  }
}
