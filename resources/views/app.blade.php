<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    {{--    <title inertia>{{ config('app.name', 'Laravel') }}</title>--}}

    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />

    @php
        $pageTitle = $page['props']['meta']['title'] ?? config('app.name', 'Exaltai Cifras');
        $pageUrl = $page['props']['meta']['url'] ?? url()->current();
    @endphp
    
    <title inertia>{{ $pageTitle }}</title>

    {{-- Open Graph (WhatsApp, Facebook, LinkedIn, etc.) --}}
    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $pageTitle }}">
    <meta property="og:url" content="{{ $pageUrl }}">


    @routes
    @viteReactRefresh
    @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
    @inertiaHead
</head>
<body class="font-sans antialiased">
@inertia
</body>
</html>
