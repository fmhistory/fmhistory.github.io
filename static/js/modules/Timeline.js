/**
 * Timeline.js
 * * Module responsible for D3.js visualization and interaction logic.
 */


const d3 = window.d3;  // D3.js is assumed to be globally available (loaded in the HTML)


class Timeline {
    /**
     * Constructor for the Timeline visualization.
     * @param {string} selector - The CSS selector for the container element (e.g., "#timeline-container").
     * @param {Object} data - The processed data object containing 'nodes' and 'links'.
     */
    constructor(selector, data) {
        this.nodes = data.nodes || []; 
        this.links = data.links || []; 
        this.containerSelector = selector;
        this.margin = { top: 90, right: 20, bottom: 30, left: 150 };
        this.width = 0; 
        this.height = 0;

        this.svg = null; // The main SVG element
        this.chartArea = null; // The group that contains all visualization elements

        // Scale and Layout Properties
        this.xScale = null;
        this.colorScale = null;
        this.categoryMap = new Map(); // To map categories to a vertical index
        this.nodesById = new Map(this.nodes.map(d => [d.id, d]));
        this.boundingBoxes = new Map(); // To save subcategory bounding boxes

        // --- CONSTANTS (Brought from timeline_old.js) ---
        this.CONFIG = {
            // Node Sizing
            NODE_RADIUS: 4, 
            MIN_NODE_RADIUS: 4, // Min radius for citation scale (Extracted)
            MAX_NODE_RADIUS: 12, // Max radius for citation scale (Extracted)

            // Layout
            PIXELS_PER_YEAR: 72, // Horizontal space of a year
            ROW_HEIGHT: 30, // Vertical distance between two rows of milestones
            BOX_PADDING: 15, // Padding around milestones when calculating the box
            BOX_GAP: 24, // Vertical distance between boxes (leaves room for the box title)
            LANE_PADDING: 26, // Space above and below the content of a category
            LABEL_CHAR_WIDTH: 6.2, // Estimated width of a character of a node label (10px font)
            BOX_TITLE_CHAR_WIDTH: 6.4, // Estimated width of a character of a box title (12px font)
            TEMP_PATH_DELIMITER: '|', // Delimiter for hierarchy
            LINK_CURVATURE_STRENGTH: 1, // For link curvature strength (0 = straight, 1 = very curved)
            MAX_CITATIONS: 5000, // Citations from which a milestone has the maximum radius (avoids outliers)

            // Categories from top to bottom. Categories not listed here are added at the end.
            CATEGORY_ORDER: ['Fundamentals', 'Software Product Lines', 'Variability Modeling', 'Automated Analysis',
                'Configuration', 'Testing and Sampling', 'Reverse Engineering', 'Evolution', 'Dynamic Variability',
                'Variability Implementation', 'Tools and Datasets', 'Artificial Intelligence'],

            // Labels
            LABEL_OFFSET: 10, // Horizontal distance of the label from the circle
            LABEL_VERTICAL_ADJUST: 3, // Fine vertical adjustment for the label
        };

        this._calculateVerticalPositions();
        this._initializeSVG();
    }

    /**
     * Initializes the main SVG canvas and the chart area group.
     */
    _initializeSVG() {
        this.svg = d3.select(this.containerSelector);

        // 2. Set initial working values (temporary)
        this.width = 1000; 
        this.height = 600;
        
        const fullWidth = this.width + this.margin.left + this.margin.right;
        const fullHeight = this.height + this.margin.top + this.margin.bottom;

        // 3. Apply initial dimensions to the existing SVG
        this.svg
            .attr("width", fullWidth)
            .attr("height", fullHeight)
            .attr("viewBox", `0 0 ${fullWidth} ${fullHeight}`);

        // 4. Create the drawing area group
        this.chartArea = this.svg.append("g")
            .attr("transform", `translate(${this.margin.left}, ${this.margin.top})`);
    }

    /**
     * Calculates the vertical position index (y_pos) for each node based on its primary category.
     * This ensures all nodes in the same primary category share the same baseline Y-position.
     */
    _calculateVerticalPositions() {
        if (this.nodes.length === 0) return;

        // 1. Find all primary categories (First element of 'hierarchy')
        const order = this.CONFIG.CATEGORY_ORDER;
        const rank = c => order.includes(c) ? order.indexOf(c) : order.length;
        const categories = Array.from(new Set(this.nodes.map(d => d.hierarchy[0])))
            .sort((a, b) => d3.ascending(rank(a), rank(b)) || d3.ascending(a, b));
        
        // 2. Create a map of Category -> Index (y_pos)
        // The index is the position of the baseline on the Y-axis.
        categories.forEach((cat, index) => {
            // We use index + 1 to avoid index 0, which can be useful for margins.
            this.categoryMap.set(cat, index + 1); 
        });

        // 3. Assign the base y_pos to each node
        this.nodes.forEach(node => {
            // node.hierarchy[0] is the primary category
            node.y_pos_base = this.categoryMap.get(node.hierarchy[0]);

            // For bounding box calculation (full paths)
            node.full_path = node.hierarchy.join(this.CONFIG.TEMP_PATH_DELIMITER);
        });
        
        // The total number of vertical baselines is the size of the map.
        this.yDomainSize = this.categoryMap.size;
    }
    
    /**
     * Defines the D3 scales based on the data domain and output range.
     */
    _setupScales() {
        // --- 1. The height depends on the content of each category: see _calculateNodeFinalPositions() ---

        // --- 2. DYNAMIC WIDTH CALCULATION (Width) ---
        
        const yearExtent = d3.extent(this.nodes, d => d.year);
        
        // Option A: Width based on Year Range
        const minPixelsPerYear = this.CONFIG.PIXELS_PER_YEAR;
        const startYear = yearExtent[0] || (new Date().getFullYear() - 10);
        const endYear = yearExtent[1] || (new Date().getFullYear());
        const totalYears = endYear - startYear + 1;
        
        let calculatedWidth = totalYears * minPixelsPerYear;
        
        // Option B: Ensure a minimum absolute width if the year range is small
        this.width = Math.max(calculatedWidth, 900); // 900px as minimum absolute width.

        // --- 4. SCALE DEFINITIONS ---
        // X Scale (Time) - Uses the new this.width
        const yearPadding = 1.5; // Years left free at both ends
        const paddedDomain = [
            startYear - yearPadding, 
            endYear + yearPadding
        ];

        this.xScale = d3.scaleLinear()
            .domain(paddedDomain) 
            .range([0, this.width]); // Range uses the dynamic width

        // Color Scale (remains the same)
        const categories = Array.from(this.categoryMap.keys());
        this.colorScale = d3.scaleOrdinal([...d3.schemeCategory10, '#1b4f72', '#7d6608']) 
            .domain(categories);

        // 🛑 NEW: Scale for Node Radius (based on Citations)
        const citationsExtent = d3.extent(this.nodes, d => Math.min(d.citations || 0, this.CONFIG.MAX_CITATIONS));

        // Define a radius range: minimum 4px, maximum 12px (adjustable)
        const minRadius = this.CONFIG.MIN_NODE_RADIUS;
        const maxRadius = this.CONFIG.MAX_NODE_RADIUS;

        this.radiusScale = d3.scaleSqrt() // d3.scaleSqrt is better for areas/volumes (circle size)
            .domain(citationsExtent)
            .range([minRadius, maxRadius])
            .clamp(true);

        // Handle case where there are no citations (extent is [0, 0])
        if (citationsExtent[0] === citationsExtent[1]) {
            this.radiusScale.domain([0, 1]).range([minRadius, minRadius]);
        }
    }
    
    /**
     * Places items in the first row where they do not overlap horizontally with the previous ones.
     * @param {Array} items - Objects with x0 and x1, sorted by x0.
     * @returns {Array} Rows of items.
     */
    _packInRows(items) {
        const rows = [];
        items.forEach(item => {
            const row = rows.find(r => r[r.length - 1].x1 <= item.x0);
            if (row) row.push(item); else rows.push([item]);
        });
        return rows;
    }

    /**
     * Calculates the final position of every node. A category is a lane whose height depends on its content.
     * Each subcategory is a box: its milestones are distributed in rows so that labels do not overlap,
     * and the boxes of a lane share the same shelf when they do not overlap in time.
     */
    _calculateNodeFinalPositions() {
        const { ROW_HEIGHT, BOX_PADDING, BOX_GAP, LANE_PADDING, LABEL_CHAR_WIDTH, BOX_TITLE_CHAR_WIDTH } = this.CONFIG;
        const sortKey = d => d.x_coord;

        this.nodes.forEach(node => {
            node.x_coord = this.xScale(node.year);
            node.label_end = node.x_coord + Math.max(14, (node.title || '').length * LABEL_CHAR_WIDTH);
        });

        this.laneCenters = new Map();
        this.laneTops = new Map();
        let laneTop = 0;
        this.categoryMap.forEach((_, category) => {
            const laneNodes = this.nodes.filter(d => d.hierarchy[0] === category);

            // 1. Distribute the milestones of each subcategory in rows (nested subcategories in consecutive rows)
            const boxes = Array.from(d3.group(laneNodes, d => d.hierarchy[1] || ''), ([name, boxNodes]) => {
                let rowCount = 0;
                const nested = d3.groups(boxNodes, d => d.hierarchy.slice(2).join('|')).sort((a, b) => d3.ascending(a[0], b[0]));
                nested.forEach(([subname, subNodes]) => {
                    if (subname && rowCount > 0) rowCount += 1; // Room for the title of the nested box
                    const items = subNodes.map(node => ({ node, x0: node.x_coord - 14, x1: node.label_end }))
                        .sort((a, b) => d3.ascending(a.x0, b.x0));
                    const rows = this._packInRows(items);
                    rows.forEach((row, i) => row.forEach(item => { item.node.row = rowCount + i; }));
                    rowCount += rows.length;
                });
                const x0 = d3.min(boxNodes, sortKey) - BOX_PADDING;
                const x1 = Math.max(d3.max(boxNodes, d => d.label_end) + BOX_PADDING, x0 + name.length * BOX_TITLE_CHAR_WIDTH);
                return { nodes: boxNodes, x0, x1: x1 + 10, height: (rowCount - 1) * ROW_HEIGHT + 2 * BOX_PADDING };
            }).sort((a, b) => d3.ascending(a.x0, b.x0));

            // 2. Distribute the boxes in shelves
            let y = laneTop + LANE_PADDING;
            this._packInRows(boxes).forEach(shelf => {
                shelf.forEach(box => box.nodes.forEach(node => {
                    node.y_pos = y + BOX_PADDING + node.row * ROW_HEIGHT;
                }));
                y += d3.max(shelf, box => box.height) + BOX_GAP;
            });
            const laneBottom = y - BOX_GAP + LANE_PADDING / 2;
            this.laneTops.set(category, laneTop);
            this.laneCenters.set(category, (laneTop + laneBottom) / 2);
            laneTop = laneBottom;
        });

        // 3. The dimensions of the SVG depend on the resulting layout
        this.height = laneTop + 20;
        const fullWidth = this.width + this.margin.left + this.margin.right;
        const fullHeight = this.height + this.margin.top + this.margin.bottom;
        this.svg.attr("width", fullWidth).attr("height", fullHeight).attr("viewBox", `0 0 ${fullWidth} ${fullHeight}`);
    }

    /**
     * NEW: Calculates the minimum bounding boxes around nodes that share a hierarchy prefix.
     */
    _calculateBoundingBoxes() {
        const boundingBoxes = new Map();
        const allUniquePrefixes = new Set();
        
        // 1. Find all unique hierarchy prefixes
        this.nodes.forEach(node => {
            let currentPathParts = [];
            if(node.hierarchy && node.hierarchy.length > 0) {
                 node.hierarchy.forEach(part => {
                    currentPathParts.push(part);
                    allUniquePrefixes.add(currentPathParts.join(this.CONFIG.TEMP_PATH_DELIMITER));
                });
            }
        });

        // 2. Calculate the box for each prefix
        allUniquePrefixes.forEach(fullPath => {
            const pathParts = fullPath.split(this.CONFIG.TEMP_PATH_DELIMITER);
            const primaryCat = pathParts[0];
            const nodesInPrefix = this.nodes.filter(d => (d.full_path + '|').startsWith(fullPath + '|'));

            if (nodesInPrefix.length > 0) {
                const x_values = nodesInPrefix.map(d => d.x_coord);
                const y_values = nodesInPrefix.map(d => d.y_pos); // Use d.y_pos (final position)

                const box = {
                    path: fullPath,
                    name: pathParts[pathParts.length - 1],
                    category: primaryCat,
                    level: pathParts.length,
                    x_min: d3.min(x_values) - this.CONFIG.BOX_PADDING,
                    x_max: Math.max(d3.max(nodesInPrefix, d => d.label_end), d3.max(x_values) + this.CONFIG.BOX_PADDING),
                    y_min: d3.min(y_values) - this.CONFIG.BOX_PADDING - 5,
                    y_max: d3.max(y_values) + this.CONFIG.BOX_PADDING
                };
                box.width = box.x_max - box.x_min;
                box.height = box.y_max - box.y_min;
                boundingBoxes.set(fullPath, box);
            }
        });
        this.boundingBoxes = boundingBoxes;
    }

    /**
     * NEW: Draws the background, axes, category lines, and Bounding Boxes.
     * This ensures that background elements are drawn first.
     */
    _drawBackgroundAndAxes() {
        const categories = Array.from(this.categoryMap.keys());

        // 1. Category labels: they stay visible when the page is scrolled horizontally
        const labels = this.chartArea.append("g").attr("class", "y-axis");
        categories.forEach(catName => {
            const words = catName.split(' ');
            const lines = words.length > 2 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : words;
            const text = labels.append("text")
                .attr("text-anchor", "end").attr("y", this.laneCenters.get(catName) - (lines.length - 1) * 8)
                .style("font-size", "13px").style("font-weight", "bold").style("fill", this.colorScale(catName))
                .style("paint-order", "stroke").style("stroke", "#f9f9f9").style("stroke-width", "5px");
            lines.forEach((line, i) => text.append("tspan").attr("x", -12).attr("dy", i ? 16 : 0).text(line));
        });
        window.addEventListener("scroll", () => {
            labels.attr("transform", `translate(${Math.max(0, window.scrollX - 20)}, 0)`);
        });
        this.categoryLabels = labels;

        // 2. X Axis (Time: Top & Bottom)
        const xAxisBottom = d3.axisBottom(this.xScale)
            .tickFormat(d3.format("d"));

        const xAxisTop = d3.axisTop(this.xScale)
            .tickFormat(d3.format("d"));
                
        this.chartArea.append("g")
            .attr("class", "x-axis")
            .attr("transform", `translate(0, ${this.height})`)
            .call(xAxisBottom);
        
        this.chartArea.append("g")
            .attr("class", "x-axis x-axis-top")
            .attr("transform", `translate(0, -20)`)
            .call(xAxisTop);

        // 3. Category Branches (Horizontal Lines)
        categories.forEach(catName => {
            const y = this.laneCenters.get(catName); // Center Y position
            if (this.laneTops.get(catName) > 0) { // Separator between categories
                this.chartArea.append("line")
                    .attr("x1", -this.margin.left).attr("x2", this.width)
                    .attr("y1", this.laneTops.get(catName)).attr("y2", this.laneTops.get(catName))
                    .attr("stroke", "#e5e8e8");
            }
            this.chartArea.append("line")
                .attr("x1", 0).attr("y1", y).attr("x2", this.width).attr("y2", y)
                .attr("stroke", "#bdc3c7").attr("stroke-dasharray", "4,4");
        });

        // 4. Bounding Boxes (level > 1 only)
        const sortedBoxes = Array.from(this.boundingBoxes.values()).sort((a, b) => d3.ascending(a.level, b.level) || d3.ascending(a.path, b.path));
        
        sortedBoxes.forEach(box => {
            if (box.level <= 1) return; // Skip the primary category box
            
            if (box.width > 0 && box.height > 0) {
                this.chartArea.append("rect")
                    .attr("x", box.x_min).attr("y", box.y_min)
                    .attr("width", box.width).attr("height", box.height)
                    .attr("fill", "#f9f9f9").attr("fill-opacity", 0.6).attr("stroke", this.colorScale(box.category))
                    .attr("stroke-dasharray", "5,3")
                    .attr("stroke-width", 1)
                    .attr("class", `bbox bbox-level-${box.level}`); 

                this.chartArea.append("text")
                    .attr("x", box.x_min + box.width / 2).attr("y", box.y_min - 5).attr("text-anchor", "middle")
                    .style("font-size", "12px").style("font-style", "italic").style("fill", this.colorScale(box.category))
                    .text(box.name);
            }
        });
    }

    /**
     * ⭐ NUEVO: Define un generador de rutas D3 para enlaces curvos (Bézier Cuadrática).
     */
    _linkPathGenerator(d) {
        const x1 = d.source.x_coord;
        const y1 = d.source.y_pos;
        const x2 = d.target.x_coord;
        const y2 = d.target.y_pos;
        
        // Punto de control para la curva (se encuentra en el centro de X)
        const x_mid = (x1 + x2) / 2;
        
        // Desplazamiento vertical para crear la curvatura.
        // Si la diferencia vertical es pequeña, la curva será sutil.
        const y_diff = Math.abs(y2 - y1);
        const curvatureOffset = y_diff * this.CONFIG.LINK_CURVATURE_STRENGTH; 
        
        // El punto de control se desplaza ligeramente en Y dependiendo de si el enlace sube o baja.
        // Nota: El offset se aplica para crear una curva 'hacia el centro' o 'alejándose'. 
        const controlY = (y1 < y2) ? y1 + curvatureOffset : y1 - curvatureOffset;
        
        // Generador de ruta (Quadratic Bézier Curve: M x1 y1 Q xc yc x2 y2)
        return `M ${x1} ${y1} Q ${x_mid} ${controlY} ${x2} ${y2}`;
    }

    /**
     * ⭐ NUEVO: Dibuja los enlaces como paths curvos.
     */
    _drawLinks() {
        // 1. Preparar datos de enlaces
        const validLinks = this.links
            .map(link => {
                const sourceNode = this.nodesById.get(link.source);
                const targetNode = this.nodesById.get(link.target);
                
                if (sourceNode && targetNode) {
                    return { source: sourceNode, target: targetNode };
                }
                return null;
            })
            .filter(link => link !== null);

        // 2. Dibujar enlaces como paths
        this.chartArea.append("g")
            .attr("class", "links")
            .selectAll("path")
            .data(validLinks, d => d.source.id + '-' + d.target.id)
            .enter()
            .append("path")
            .attr("class", "link")
            .attr("d", d => this._linkPathGenerator(d)) // Usa el nuevo generador de path curvo
            .style("fill", "none") 
            .style("stroke", "#ccc") 
            .style("stroke-width", 1.5)
            .lower(); // Mueve los enlaces al fondo de la visualización
        
        // COMENTARIO DE IMPLEMENTACIÓN PARA LA CURVA CONDICIONAL:
        // Para implementar la curva *solo* cuando un enlace cruza un nodo, 
        // se requiere una función de detección de intersección (Link-Circle Intersection)
        // que debe ejecutarse por cada enlace con todos los nodos. 
        // Si se detecta una intersección, el path del enlace debería modificarse
        // para saltar (jump) usando múltiples segmentos o una curva de mayor orden.
    }

    /**
     * ⭐ NUEVO: Dibuja los nodos y etiquetas.
     */
    _drawNodes() {
        const nodesGroup = this.chartArea.append("g").attr("class", "nodes");
        
        // 1. Draw Nodes (Circles)
        const nodeCircles = nodesGroup.selectAll(".node")
            .data(this.nodes, d => d.id) 
            .enter()
            .append("circle")
            .attr("class", "node")
            .attr("r", d => this.radiusScale(d.citations || 0))
            .attr("cx", d => d.x_coord) 
            .attr("cy", d => d.y_pos)  
            .attr("fill", d => this.colorScale(d.hierarchy[0]))
            .style("cursor", "pointer");

        // Tooltip Events
        nodeCircles.on("mouseover", (event, d) => { this._showTooltip(event, d); this._highlightLinks(d); })
            .on("mousemove", (event) => d3.select("#custom-tooltip")
                                             .style("left", (event.pageX + 10) + "px")
                                             .style("top", (event.pageY - 20) + "px"))
            .on("mouseout", () => { this._hideTooltip(); this._highlightLinks(null); })

        // 2. ADD INTERACTIVITY (Click)
        nodeCircles.on("click", (event, d) => { 
            if (typeof window.showNodeDetails === 'function') {
                window.showNodeDetails(d);
            } else {
                console.error("ERROR: window.showNodeDetails(data) is not defined. Ensure it is imported and made global in main.js.");
            }
        });

        // 3. Draw Labels (Titles)
        nodesGroup.selectAll(".node-label")
            .data(this.nodes, d => d.id) 
            .enter()
            .append("text") 
            .attr("class", "node-label")
            .attr("x", d => d.x_coord) 
            // Usa el radio dinámico de la escala para evitar superposición con círculos grandes
            .attr("y", d => d.y_pos - this.radiusScale(d.citations || 0) - this.CONFIG.LABEL_VERTICAL_ADJUST) 
            .text(d => d.title || `Node ${d.id}`) 
            .style("font-size", "10px")
            .style("fill", "#555")
            .style("pointer-events", "none")
            .style("text-anchor", "start"); // Alinear el texto al inicio (center para centrar)
    }

    /**
     * Shows the custom tooltip with node content.
     * @param {Object} event - The mouse event.
     * @param {Object} d - The node data.
     */
    _showTooltip(event, d) {
        const tooltip = d3.select("#custom-tooltip");
        
        // Tooltip content (similar to the old code)
        const categoryPath = d.hierarchy ? d.hierarchy.join(' ➔ ') : '';
        const yearText = d.year ? `(${d.year})` : '';
        const citationsText = d.citations ? `${d.citations} citations` : 'No citation data';
        // <small class="text-muted">${categoryPath} ${yearText}</small>
        tooltip.html(`
            <div style="font-size: 14px;">
                <strong>${d.longtitle || d.title}</strong> ${yearText}
            </div>
            <small class="text-muted">${categoryPath}</small>
            <p class="mt-1 mb-0 small fw-bold">${citationsText}</p>
        `);

        // Position: Move the tooltip near the cursor
        tooltip.style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 20) + "px")
            .style("opacity", 0.95);
    }

    /**
     * Highlights the links of a milestone with its predecessors and successors.
     * @param {Object|null} d - The node data, or null to restore the links.
     */
    _highlightLinks(d) {
        const base = this.story ? 0.08 : null; // Links fade while a story is shown
        this.chartArea.selectAll(".link")
            .style("stroke", l => d && (l.source === d || l.target === d) ? this.colorScale(d.hierarchy[0]) : "#ccc")
            .style("stroke-opacity", l => !d ? base : (l.source === d || l.target === d ? 1 : (base || 0.15)));
    }

    /**
     * Shows a story: its key milestones, joined by a line, stand out over the supporting ones and the rest fades.
     * @param {Object|null} story - Object with 'key' and 'supporting' lists of ids, or null to show everything.
     */
    showStory(story) {
        this.story = story;
        const key = new Set(story ? story.key : []), supporting = new Set(story ? story.supporting : []);
        const opacity = d => !story || key.has(d.id) ? 1 : supporting.has(d.id) ? 0.55 : 0.1;
        this.chartArea.selectAll(".node").style("opacity", opacity)
            .attr("stroke", d => key.has(d.id) ? "#2c3e50" : null).attr("stroke-width", d => key.has(d.id) ? 2 : null);
        this.chartArea.selectAll(".node-label").style("opacity", opacity)
            .style("font-weight", d => key.has(d.id) ? "bold" : null);
        this.chartArea.selectAll(".story-line").remove();
        if (story) {
            const nodes = story.key.map(id => this.nodesById.get(id)).filter(Boolean);
            this.chartArea.insert("path", ".nodes").attr("class", "story-line")
                .attr("d", d3.line().x(d => d.x_coord).y(d => d.y_pos).curve(d3.curveMonotoneX)(nodes));
        }
        this._highlightLinks(null);
    }

    /**
     * Scrolls the page to center a milestone and marks it.
     * @param {string|null} id - The id of the milestone, or null to remove the mark.
     */
    focusNode(id) {
        this.chartArea.selectAll(".story-focus").remove();
        const node = id && this.nodesById.get(id);
        if (!node) return;
        this.chartArea.append("circle").attr("class", "story-focus")
            .attr("cx", node.x_coord).attr("cy", node.y_pos).attr("r", this.radiusScale(node.citations || 0) + 6);
        const box = this.svg.node().getBoundingClientRect();
        window.scrollTo({
            left: box.left + window.scrollX + this.margin.left + node.x_coord - window.innerWidth / 2,
            top: box.top + window.scrollY + this.margin.top + node.y_pos - window.innerHeight / 2,
            behavior: "smooth"
        });
    }

    /**
     * Hides the tooltip.
     */
    _hideTooltip() {
        d3.select("#custom-tooltip").style("opacity", 0);
    }

    /**
     * Main rendering method called from main.js.
     */
    render() {
        if (this.nodes.length === 0) {
            console.warn("Cannot render timeline: No processed data nodes available.");
            return;
        }
        
        this._setupScales();
        this._calculateNodeFinalPositions();
        this._calculateBoundingBoxes();
        this._drawBackgroundAndAxes();
        this._drawLinks();
        this._drawNodes();
        this.categoryLabels.raise();

        console.log("Timeline rendered successfully.");
    }
}

// Export the class
export { Timeline };