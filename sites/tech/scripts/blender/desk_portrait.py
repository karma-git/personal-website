"""Seated, stylized portrait and graphite Aeron-inspired chair. Both face local +Z."""

from __future__ import annotations

import math
import random

import bpy

from lib import (
    add_beveled_box, add_cyl, add_ellipsoid, add_tube, fabric_mat,
    finalize_mesh, link_obj, make_anchor, pbr_mat, t_vec,
)


def surface(parent, name, rows, material, closed=False):
    """Build a smooth quad surface from rows of points."""
    width = len(rows[0])
    faces = [
        (r * width + c, r * width + (c + 1) % width,
         (r + 1) * width + (c + 1) % width, (r + 1) * width + c)
        for r in range(len(rows) - 1)
        for c in range(width if closed else width - 1)
    ]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([t_vec(*point) for row in rows for point in row], [], faces)
    mesh.update()
    return finalize_mesh(link_obj(bpy.data.objects.new(name, mesh), parent), material)


def loft(parent, name, rings, material):
    """Stack horizontal elliptical sections from bottom to top."""
    return surface(parent, name, [
        [(x + rx * math.sin(a), y, z + rz * math.cos(a))
         for a in (math.tau * i / 40 for i in range(40))]
        for x, y, z, rx, rz in rings
    ], material, closed=True)


def tube(parent, name, points, radius, material, taper=None):
    return add_tube(parent, name, points, radius, material,
                    bevel_res=1, curve_res=4, taper_end=taper)


def build_aeron():
    chair = make_anchor('aeron')
    frame = pbr_mat('aeron_graphite', '#343840', roughness=.49, metallic=.24)
    rubber = pbr_mat('aeron_soft_touch', '#24272d', roughness=.74)
    mesh = pbr_mat('aeron_weave', '#484b4f', roughness=.88)
    metal = pbr_mat('aeron_piston', '#72777b', roughness=.32, metallic=.7)

    add_cyl(chair, 'gas_lift', (0, .37, 0), .082, .47, frame)
    add_cyl(chair, 'piston', (0, .62, 0), .050, .32, metal)
    add_ellipsoid(chair, 'tilt_housing', (0, .72, 0), (.24, .10, .25), frame)
    for i in range(5):
        angle = math.tau * i / 5
        x, z = math.sin(angle), math.cos(angle)
        tube(chair, f'base_spoke_{i}', [(0, .23, 0), (.36*x, .20, .36*z),
             (.54*x, .15, .54*z)], .045, frame, .74)
        wheel = make_anchor(f'caster_{i}', chair, (.54*x, .112, .54*z), (0, angle, 0))
        for sign in (-1, 1):
            add_cyl(wheel, 'caster_tread', (sign*.043, 0, 0), .071, .040, rubber,
                    verts=20, rot=(0, 0, math.pi/2))

    seat_path = [(0, .86, .47), (-.34, .87, .46), (-.49, .85, .23), (-.47, .83, -.24),
                 (-.31, .82, -.41), (.31, .82, -.41), (.47, .83, -.24), (.49, .85, .23),
                 (.34, .87, .46), (0, .86, .47)]
    tube(chair, 'waterfall_seat_frame', seat_path, .035, frame)
    add_ellipsoid(chair, 'woven_seat', (0, .811, .014), (.435, .044, .418), mesh)

    def back(u, v):
        # Wide across shoulders with a narrow lumbar section and concave forward face.
        width = .30 + .16 * math.sin(v * math.pi * .78) + .029 * v
        return (u * width, .91 + .99*v - .12*abs(u)**3 * (2*v-1),
                -.435 - .25*v + .13*math.sin(math.pi*v) + .13*u*u)

    rim = ([back(-1, i/14) for i in range(15)]
           + [back(i/8-1, 1) for i in range(1, 17)]
           + [back(1, 1-i/14) for i in range(1, 15)]
           + [back(1-i/8, 0) for i in range(1, 17)])
    tube(chair, 'backrest_frame', rim, .042, frame)
    for side in (-1, 1):
        tube(chair, 'arm_support', [(side*.34, .74, -.14), (side*.51, .88, -.26),
             (side*.53, 1.12, -.22)], .038, frame)
        add_beveled_box(chair, 'arm_pad', (side*.53, 1.16, -.077),
                        (.137, .074, .385), rubber, bevel=.035)
    for i in range(1, 26):
        u = i/13-1
        tube(chair, 'warp', [back(u, j/8) for j in range(9)], .004, mesh)
    for i in range(1, 30):
        v = i/30
        tube(chair, 'weft', [back(j/6-1, v) for j in range(13)], .004, mesh)

    tube(chair, 'lumbar_support', [(0, .84, -.36), (0, 1.15, -.48), (0, 1.37, -.51)],
         .046, frame)
    add_ellipsoid(chair, 'lumbar_pad', (0, 1.33, -.47), (.138, .071, .031), rubber)
    return chair


def build_desk_portrait():
    person = make_anchor('desk_portrait')
    denim = fabric_mat('portrait_black_denim', '#0b0c0f', '#232429', weave_freq=76, uv_scale=(3, 3))
    denim.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value = 0
    denim.node_tree.nodes['Normal Map'].inputs['Strength'].default_value = .25
    stripe = pbr_mat('portrait_three_stripes', '#9c9b9b', roughness=.82)
    seam = pbr_mat('portrait_denim_seams', '#525057', roughness=.90)
    ribbing = pbr_mat('portrait_black_trim', '#22232a', roughness=.90)
    skin = pbr_mat('portrait_skin', '#c68e75', roughness=.61)
    sole = pbr_mat('portrait_sneaker_sole', '#aba59b', roughness=.81)

    add_ellipsoid(person, 'seated_hips', (0, .96, -.055), (.345, .17, .265), denim)
    loft(person, 'denim_jacket', [
        (0, y, z, rx, rz) for y, z, rx, rz in [
            (.99, -.07, .27, .16), (1.07, -.082, .31, .188), (1.26, -.098, .317, .193),
            (1.48, -.12, .357, .213), (1.67, -.12, .42, .208),
            (1.77, -.11, .38, .181), (1.82, -.095, .23, .153), (1.84, -.082, .142, .12),
        ]
    ], denim)
    add_ellipsoid(person, 'neck', (0, 1.886, -.068), (.118, .177, .116), skin)
    tube(person, 'jacket_zip', [(0, 1.045, .115), (0, 1.28, .101),
         (0, 1.58, .103), (0, 1.79, .085)], .009, seam)
    add_beveled_box(person, 'zip_pull', (0, 1.731, .105), (.018, .046, .016), stripe, bevel=.005)
    badge = make_anchor('trefoil', person, (.151, 1.64, .076), (0, .34, 0))
    for leaf in (-1, 0, 1):
        add_ellipsoid(badge, 'trefoil_leaf', (leaf*.013, .010, 0),
                      (.007, .019, .003), stripe, subdivisions=2, rot=(0, 0, -leaf*.63))
    for i in range(3):
        add_beveled_box(badge, 'trefoil_bar', (0, -.006-i*.005, .002),
                        (.045-i*.007, .002, .003), stripe, bevel=.001)
    for side in (-1, 1):
        tube(person, 'stand_collar', [(0, 1.78, .09), (side*.142, 1.825, .072),
             (side*.151, 1.898, -.09), (0, 1.894, -.216)], .037, ribbing)
        tube(person, 'chest_pocket', [(side*.09, 1.56, .093), (side*.225, 1.57, .063)],
             .007, seam)
        # The right wrist sits higher on the mouse, the left reaches the keycaps.
        hand_x, hand_y, hand_z = (.52, 1.792, .921) if side == -1 else (.212, 1.729, .826)
        elbow_x = .53 if side == -1 else .40
        wrist_y, wrist_z = hand_y-.01, hand_z-.074
        tube(person, 'sleeve', [(side*.325, 1.676, -.109), (side*.535, 1.52, -.02),
             (side*.509, 1.42, .168), (side*elbow_x, 1.58, .48),
             (side*hand_x, wrist_y, wrist_z)], .129, denim, .54)
        add_ellipsoid(person, 'cuff', (side*hand_x, wrist_y, wrist_z), (.073, .067, .055), ribbing)
        add_ellipsoid(person, 'hand', (side*hand_x, hand_y, hand_z), (.068, .034, .096), skin,
                      rot=(.11, -side*.16, 0))
        add_ellipsoid(person, 'thumb', (side*(hand_x-.05), hand_y-.018, hand_z-.017),
                      (.029, .028, .05), skin)
        for offset in (-.033, 0, .033):
            tube(person, 'sleeve_stripe', [
                (side*(.274+offset), 1.802, -.174), (side*(.416+offset), 1.766, -.138),
                (side*(.529+.78*offset), 1.615+.48*offset, -.057),
                (side*(.595+.65*offset), 1.49+.72*offset, .15),
                (side*(elbow_x+.09+.60*offset), 1.63+.72*offset, .49),
                (side*(hand_x+.045+.53*offset), wrist_y+.052+.67*offset, wrist_z-.005),
            ], .011, stripe, .68)

        tube(person, 'jeans_thigh', [(side*.163, .979, -.09), (side*.205, .986, .20),
             (side*.254, .92, .465), (side*.264, .843, .566)], .175, denim, .73)
        tube(person, 'jeans_shin', [(side*.26, .88, .531), (side*.274, .65, .56),
             (side*.279, .30, .473), (side*.277, .168, .476)], .129, denim, .67)
        add_ellipsoid(person, 'denim_knee', (side*.264, .861, .541), (.127, .131, .134), denim)
        for offset in (-.026, 0, .026):
            tube(person, 'jeans_stripe', [
                (side*.315, .99+offset, -.065), (side*.376, .99+offset, .24),
                (side*.39, .923+offset, .472), (side*.393, .80+offset, .585),
                (side*.377, .585, .524+offset), (side*.365, .185, .478+offset),
            ], .010, stripe)
        shoe = make_anchor('sneaker', person, (side*.277, .041, .54), (0, side*.15, 0))
        add_beveled_box(shoe, 'rubber_outsole', (0, .029, .048), (.234, .058, .422), sole, bevel=.028)
        add_ellipsoid(shoe, 'sneaker_upper', (0, .092, .04), (.110, .071, .202), ribbing)
        for i in range(4):
            tube(shoe, 'lace', [(-.048, .154, .034+i*.026), (.047, .153, .031+i*.026)],
                 .0055, seam)

    head = make_anchor('portrait_head', person, (0, 2.094, -.059), (-.035, 1.01, -.045))
    build_face(head, skin)
    return person


def build_face(head, skin):
    hair = [pbr_mat(f'portrait_hair_{i}', color, roughness=.72)
            for i, color in enumerate(('#30221e', '#3c2a22', '#4b352a', '#573f31'))]
    beard = pbr_mat('portrait_short_beard', '#694839', roughness=.88)
    mouth = pbr_mat('portrait_lips', '#ae6c5e', roughness=.73)
    shadow = pbr_mat('portrait_lid_and_lip_line', '#654035', roughness=.80)
    white = pbr_mat('portrait_sclera', '#eee2d5', roughness=.34)
    iris = pbr_mat('portrait_blue_iris', '#609fbd', roughness=.31)
    pupil = pbr_mat('portrait_pupil', '#152632', roughness=.29)

    # Height, cross-section half-width, depth midpoint, and depth radius.
    profile = [
        (-.246, .048, .044, .056), (-.227, .101, .025, .134),
        (-.199, .147, .013, .168), (-.156, .17, .007, .179),
        (-.108, .187, .005, .180), (-.057, .195, .001, .183),
        (-.004, .207, -.006, .186), (.043, .205, -.012, .178),
        (.082, .209, -.016, .195), (.126, .212, -.022, .194),
        (.174, .207, -.036, .196), (.219, .184, -.043, .175),
        (.254, .136, -.048, .141), (.279, .065, -.059, .082), (.288, .001, -.065, .001),
    ]

    def face_point(y, a, offset=0):
        for lower, upper in zip(profile, profile[1:]):
            if y <= upper[0]:
                t = (y-lower[0])/(upper[0]-lower[0])
                width, center, depth = [lo+(hi-lo)*t for lo, hi in zip(lower[1:], upper[1:])]
                break
        x = (width+offset) * math.sin(a)
        front = max(0, math.cos(a))
        z = center + (depth+offset)*math.cos(a)

        def feature(cx, cy, sx, sy):
            return math.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2) * front**4

        z += .056*feature(0, .008, .042, .093) + .047*feature(0, -.047, .053, .029)
        z += .012*(feature(-.036, -.053, .022, .021) + feature(.036, -.053, .022, .021))
        z += .020*feature(0, -.134, .10, .045)
        return x, y, z

    angles = [math.tau*i/64 for i in range(64)]
    surface(head, 'sculpted_face', [[face_point(y, a) for a in angles]
            for y, *_ in profile], skin, closed=True)
    beard_angles = [i/48*4.22-2.11 for i in range(49)]
    def beard_edge(a):
        return -.171 + .226*math.sin(min(abs(a)*.67, math.pi/2))**1.95
    surface(head, 'trimmed_beard', [
        [face_point(-.244 + (beard_edge(a)+.244)*i/16, a, .004) for a in beard_angles]
        for i in range(17)
    ], beard)
    for side in (-1, 1):
        add_ellipsoid(head, 'ear', (side*.204, -.02, -.034), (.046, .078, .037), skin, rot=(0, 0, -side*.15))
        add_ellipsoid(head, 'ear_concha', (side*.222, -.024, -.004), (.021, .049, .010), mouth)
        eye = make_anchor('eye', head, (side*.091, .037, .157), (0, side*.24, side*.04))
        add_ellipsoid(eye, 'eye_white', (0, 0, 0), (.053, .023, .017), white)
        add_ellipsoid(eye, 'blue_iris', (-side*.006, .001, .014), (.016, .018, .008), iris)
        add_ellipsoid(eye, 'pupil', (-side*.006, .001, .021), (.007, .009, .004), pupil)
        tube(eye, 'upper_lid', [(-.053, 0, -.001), (-.028, .026, .016),
             (.025, .026, .018), (.053, 0, -.001)], .006, shadow)
        tube(head, 'eyebrow', [(side*.042, .083, .187), (side*.083, .109, .182),
             (side*.123, .106, .164), (side*.159, .085, .133)], .013, hair[1], .59)
        _, _, nose_z = face_point(-.067, side*.16)
        add_ellipsoid(head, 'nostril', (side*.030, -.068, nose_z-.004), (.009, .004, .006), shadow)
        tube(head, 'moustache', [(side*.008, -.095, .201), (side*.033, -.087, .199),
             (side*.063, -.097, .185), (side*.076, -.114, .179)], .007, beard, .48)

    tube(head, 'lower_lip', [(-.068, -.128, .18), (-.031, -.149, .203),
         (.031, -.149, .203), (.071, -.121, .18)], .009, mouth)
    tube(head, 'smile_line', [(-.071, -.125, .181), (-.029, -.134, .206),
         (.028, -.135, .206), (.074, -.119, .181)], .005, shadow, .65)

    # Tapered sides and longer, irregular curls swept across the crown.
    def scalp(a, t):
        limit = 1.68 - .65 * math.cos(a) + .08*math.sin(3*a)
        polar = t*limit
        return (.235*math.sin(polar)*math.sin(a),
                .090+.248*math.cos(polar),
                -.050+.238*math.sin(polar)*math.cos(a))

    surface(head, 'hair_cap', [[scalp(a, i/15) for a in angles]
            for i in range(15, 0, -1)] + [[scalp(a, .001) for a in angles]], hair[0], closed=True)
    rng = random.Random(144)
    for i in range(54):
        a = i * 2.39996
        t = rng.uniform(.21, 1.0)
        x, y, z = scalp(a, t)
        radius = rng.uniform(.027, .059)
        rise = rng.uniform(.014, .062)
        points = [
            (x + .053*f + radius*math.sin(f*5.8), y + rise*math.sin(math.pi*f),
             z + radius*(1-math.cos(f*5.8))*.72 - .05*f)
            for f in (j/10 for j in range(11))
        ]
        tube(head, 'swept_curl', points, rng.uniform(.012, .024), rng.choice(hair), .31)
