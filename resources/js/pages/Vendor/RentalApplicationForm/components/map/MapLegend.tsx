import MapLegend from '@/components/MapLegend';

export default function VendorMapLegend() {
    return (
        <MapLegend
            fullWidth={true}
            includeReserved={true}
            includeSelected={true}
            itemSpacing="tight"
            itemPadding="tight"
            indicatorSize="normal"
            imageRenderMethod="background"
            scrollable={true}
            maxHeight="250px"
            width="250px"
            imageSize="40px"
            fontSize="12px"
            contentPadding="12px"
        />
    );
}
