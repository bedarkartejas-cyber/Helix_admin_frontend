// src/constants/laptopCatalog.ts

export interface LaptopCatalogItem {
    name: string;
    images: string;
    url_link: string;
    category: string;
}

export const LAPTOP_CATALOG: LaptopCatalogItem[] = [
    {
        name: "Victus 17",
        images: "https://www.hp.com/wcsstore/hpusstore/Treatment/mdps/Q3FY21_omen_victus16/omen_victus_heroImage1.png",
        url_link: "https://victus17.vercel.app/",
        category: "Gaming"
    },
    {
        name: "Pavillion Plus 14 OLED",
        images: "https://www.notebookcheck.com/fileadmin/Notebooks/News/_nc3/pavilion_plus_06.jpg",
        url_link: "https://pavillion-plus14oled.vercel.app/",
        category: "Creator"
    },
    {
        name: "OMEN 16",
        images: "https://www.omen.com/content/dam/sites/omen/worldwide/laptops/2023-omen-16-intel/ImageMain322x.png",
        url_link: "https://hp-laptopss.vercel.app/omen-16",
        category: "Gaming"
    }
];