import { json, useLoaderData, useNavigate } from '@remix-run/react';
import { authenticate } from 'app/shopify.server';
import {
    Page,
    Layout,
    LegacyCard,
    ResourceList,
    Thumbnail,
    Text,
    Button,
    EmptyState,
} from "@shopify/polaris";
import React from 'react'
import { a } from 'node_modules/vite/dist/node/moduleRunnerTransport.d-DJ_mE5sf';

export const loader = async ({ request }: any) => {
    const { admin } = await authenticate.admin(request);
    const response = await admin.graphql(`
        query fetchProducts {
            products(first: 10) {
                edges {
                    node {
                        id
                        title
                        handle
                        description
                        priceRangeV2 {
                            minVariantPrice {
                                amount
                                currencyCode
                            }
                        }
                        featuredImage {
                            url
                            altText
                            width
                            height
                        }
                        status
                        totalInventory
                    }
                }
            }
        }
    `);
    const ProductsData = (await response.json()).data;
    console.log("ProductsData", ProductsData);
    return json({
        products: ProductsData.products.edges
    });
}

function Products() {
    const { products } = useLoaderData<typeof loader>();
    const navigate = useNavigate();

    if (!products || products.length === 0) {
        return (
            <Page>
                <EmptyState
                    heading="No products found"
                    action={{ content: 'Add product', onAction: () => navigate('/products/new') }}
                    image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                >
                    <p>Start adding products to your store</p>
                </EmptyState>
            </Page>
        );
    }

    return (
        <Page
            title="Products"
            primaryAction={{
                content: 'Add product',
                onAction: () => navigate('/products/new'),
            }}
        >
            <Layout>
                <Layout.Section>
                    <LegacyCard>
                        <ResourceList
                            resourceName={{ singular: 'product', plural: 'products' }}
                            items={products}
                            renderItem={(item) => {
                                const { node: product } = item;
                                const price = product.priceRangeV2?.minVariantPrice?.amount
                                    ? `${product.priceRangeV2.minVariantPrice.currencyCode} ${product.priceRangeV2.minVariantPrice.amount}`
                                    : 'No price set';

                                return (
                                    <ResourceList.Item
                                        id={product.id}
                                        onClick={() => navigate(`/products/${product.handle}`)}
                                        media={
                                            <Thumbnail
                                                source={product.featuredImage?.url || ''}
                                                alt={product.featuredImage?.altText || product.title}
                                            />
                                        }
                                        accessibilityLabel={`View details for ${product.title}`}
                                    >
                                        <Text variant="bodyMd" fontWeight="bold" as="h3">
                                            {product.title}
                                        </Text>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Text variant="bodyMd" as="p">
                                                {price}
                                            </Text>
                                            <Text variant="bodyMd" as="p">
                                                Inventory: {product.totalInventory}
                                            </Text>
                                            <Button
                                                onClick={(e: any) => {
                                                    e.stopPropagation();
                                                    navigate(`/products/${product.handle}/edit`);
                                                }}
                                            >
                                                Edit
                                            </Button>
                                        </div>
                                    </ResourceList.Item>
                                );
                            }}
                        />
                    </LegacyCard>
                </Layout.Section>
            </Layout>
        </Page>
    )
}
export default Products