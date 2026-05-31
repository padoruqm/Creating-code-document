import { DrawerComponent, MenuComponent, ScrollComponent, ScrollTopComponent, StickyComponent, ToggleComponent } from "./components";

const menuReinitialization = () => {
  setTimeout(() => {
    ToggleComponent.bootstrap();
    ScrollTopComponent.bootstrap();
    DrawerComponent.bootstrap();
    StickyComponent.bootstrap();
    MenuComponent.bootstrap();
    ScrollComponent.bootstrap();
  }, 50);
}

export { menuReinitialization }
