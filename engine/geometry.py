"""Shared export geometry, validated against the original session."""


def output_size(project):
    # Projects through 35.1 recorded camera dimensions even though their
    # working plate was always 720p. Only trust explicit plate dimensions.
    source = project.get('source') or {}
    width = source.get('cleanWidth', 1280)
    height = source.get('cleanHeight', 720)
    if (type(width) is not int or type(height) is not int or
            not 0 < width <= 3840 or height <= 0 or
            width % 2 or height % 2 or width * 9 != height * 16):
        raise ValueError('工程底片的分辨率无效。')
    return width, height


def overlay_height(width):
    # Match Math.round() in the browser at fractional pixel boundaries.
    return (width * 280 + 640) // 1280


def strip_limit(width):
    return (4 * width + 1) * overlay_height(width) + 131072
