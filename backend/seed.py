"""Seed garden plans replicated from Mom's paper sketches (5 boxes, 4 cols x 8 rows of 1 sq ft)."""

E = "."


def box(name, rows):
    rows = [r.split() for r in rows]
    while len(rows) < 8:
        rows.append([E] * 4)
    cells = [None if c == E else c for r in rows for c in r]
    assert len(cells) == 32, name
    return {"name": name, "cells": cells}


PLANS = [
    {
        "year": 2020,
        "title": "2020 Boyer Garden",
        "notes": "4/18 sowed peas, lettuces, parsley, broccoli, carrots, red onions, green onions.\n5/18 sowed zucchini, summer squash, corn, green beans, sunflowers, cukes, 3 types of flowers, Brussels sprouts.",
        "inground": ["pumpkin"],
        "boxes": [
            box("Tomatoes & Melons", ["tomato basil tomato cucumber", "cucumber marigold broccoli cucumber", "broccoli broccoli carrot carrot", "carrot carrot carrot carrot", "melon melon . .", "melon melon . .", "zinnia zinnia zinnia zinnia"]),
            box("Squash & Strawberries", ["peas peas peas peas", "peas pumpkin pumpkin peas", "squash tomato tomato squash", "squash . . squash", "zucchini tomato tomato zucchini", "zucchini . . zucchini", "strawberry strawberry strawberry strawberry", "nasturtium strawberry strawberry nasturtium"]),
            box("Sunflowers & Bush Cukes", ["sunflower sunflower sunflower sunflower", "cucumber cucumber cucumber cucumber", "pumpkin tomato tomato pumpkin", "tomato pumpkin pumpkin tomato", "gourd . . gourd", "gourd zinnia zinnia gourd", "zinnia zinnia zinnia zinnia"]),
            box("Corn & Beans", ["corn corn corn corn", "corn corn corn corn", "corn corn corn corn", "beans beans beans beans", "roma beans beans roma", "gourd . . gourd", "zinnia zinnia zinnia zinnia"]),
            box("Chives, Peas & Pie Pumpkins", ["chives chives chives chives", "onion parsley parsley onion", "peas peas lettuce lettuce", "lettuce lettuce lettuce lettuce", "pumpkin pumpkin peas peas", "pumpkin pumpkin peas peas", "nasturtium nasturtium nasturtium nasturtium"]),
        ],
    },
    {
        "year": 2023,
        "title": "2023 Garden",
        "notes": "Pumpkins in ground. Garlic: 2-3\" deep.\nCucumbers YES: carrots, onions, bush beans, sunflower. NO: herbs, melons, potatoes, brassicas.\nZucchini with: squash, corn, melon, lettuce, peas, sunflowers, marigolds, tomato.\nCarrots with: peas, lettuce, rosemary, sage, onions, tomatoes, marigolds.\nPotatoes with: kale, beans, corn, garlic, chives, parsley, onions.\nTomatoes: Husky Red Cherry, Pineapple Heirloom, Sungold, Baby Roma, Sun Sugar.",
        "inground": ["pumpkin", "sunflower"],
        "boxes": [
            box("Tomato, Zucchini & Herbs", ["sunflower sunflower sunflower sunflower", "tomato tomato zucchini zucchini", "pepper basil cilantro pepper", "chives lettuce lettuce chives", "watermelon watermelon lettuce lettuce", "watermelon watermelon spinach spinach", "carrot carrot carrot carrot"]),
            box("Strawberries & Asparagus", ["strawberry asparagus asparagus strawberry", "strawberry asparagus asparagus strawberry", "strawberry peas peas strawberry", "strawberry cucumber cucumber strawberry", "strawberry asparagus asparagus strawberry", "strawberry spinach spinach strawberry"]),
            box("Sunflowers & Marketmore", ["sunflower sunflower sunflower sunflower", "cucumber cucumber cucumber cucumber", "tomato . . tomato", "zinnia zinnia zinnia zinnia", "nasturtium lettuce lettuce arugula", "melon melon arugula arugula", "garlic garlic basil basil", "carrot carrot carrot carrot"]),
            box("Corn, Beans & Squash", ["corn corn corn corn", "beans corn corn beans", "squash nasturtium nasturtium zucchini", "spaghetti beans beans zucchini", "onion carrot onion carrot", "carrot onion carrot onion"]),
            box("Potatoes & Kale", ["tomato tomato peas peas", "rosemary carrot carrot carrot", "chives chives beans beans", "potato potato potato potato", "potato potato potato potato", "kale kale onion kale"]),
        ],
    },
    {
        "year": 2025,
        "title": "2025 Garden Plan",
        "notes": "Plant sunflowers by: corn, tomatoes, cukes, melons, squash. NO: pole beans, potatoes.\nThings to plant marigolds by: tomatoes, cukes, eggplants, lettuce, peppers, beans.\nAdd sunflowers 'Jerusalem Gold' and 'Little Dorrit'. A-frame trellis for Japanese & Marketmore cukes.",
        "inground": ["pumpkin"],
        "boxes": [
            box("Tomatoes w/ Basil", ["sunflower tomato basil tomato", "tomato basil onion onion", "calendula nasturtium lettuce lettuce", "lettuce lettuce lettuce lettuce", "spaghetti spaghetti . .", "spaghetti spaghetti . ."]),
            box("Strawberries & Asparagus", ["strawberry . . strawberry", "strawberry arugula arugula strawberry", "strawberry arugula arugula strawberry", "strawberry asparagus asparagus strawberry", "strawberry asparagus asparagus strawberry", "strawberry strawberry strawberry strawberry"]),
            box("Cucumber A-Frame", ["cucumber cucumber cucumber cucumber", "cucumber cucumber cucumber cucumber", "cucumber . . cucumber", "sunflower eggplant eggplant .", "calendula carrot carrot calendula", "carrot carrot carrot carrot"]),
            box("Peas, Melons & Winter Squash", ["peas peas beans beans", "watermelon watermelon watermelon watermelon", "marigold marigold marigold marigold", "kale kale acorn butternut", "carrot carrot carrot carrot"]),
            box("Zucchini & Peppers", ["sunflower pumpkin pumpkin sunflower", "zucchini zucchini zucchini .", "squash squash . .", "carrot carrot carrot carrot", "pepper pepper poblano poblano"]),
        ],
    },
    {
        "year": 2027,
        "title": "2027 Garden — a fresh start",
        "notes": "A suggested plan built around your favorites: sweet tomatoes, zucchini, cucumbers, carrots, herbs and potatoes. Pumpkins stay in the ground away from the boxes. Lots of deterrents (nasturtium, radish, marigold) and pollinator flowers near every squash. Change anything you like!",
        "inground": ["pumpkin", "pumpkin"],
        "boxes": [
            box("Sweet Tomato Box", ["tomato basil basil tomato", "tomato marigold marigold tomato", "basil carrot carrot basil", "carrot carrot carrot carrot", "onion lettuce lettuce onion", "tomato basil basil tomato", "tomato marigold marigold tomato", "nasturtium thyme thyme nasturtium"]),
            box("Cucumber Trellis", ["cucumber cucumber cucumber cucumber", "nasturtium beans beans radish", "carrot carrot onion onion", "dill dill sunflower sunflower", "beans beans beans beans", "lettuce lettuce spinach spinach", "carrot carrot carrot carrot", "borage marigold marigold borage"]),
            box("Zucchini & Friends", ["zucchini zucchini radish nasturtium", "zucchini zucchini borage marigold", "peas peas peas peas", "corn corn corn corn", "corn corn corn corn", "beans beans beans beans", "zucchini zucchini nasturtium marigold", "zucchini zucchini radish borage"]),
            box("Herbs & Potatoes", ["potato potato potato potato", "potato potato potato potato", "chives parsley parsley chives", "kale kale beans beans", "rosemary rosemary sage sage", "thyme thyme basil basil", "strawberry strawberry strawberry strawberry", "calendula zinnia zinnia calendula"]),
            box("Pollinators & Roots", ["sunflower sunflower zinnia zinnia", "peas peas peas peas", "carrot carrot carrot carrot", "lettuce lettuce spinach arugula", "pepper pepper eggplant marigold", "garlic garlic garlic garlic", "onion onion onion onion", "nasturtium calendula zinnia marigold"]),
        ],
    },
]
