/**
 * StorySelector.js
 * * Bar to follow one of the stories of static/data/stories.json through its key milestones.
 * The story is kept in the URL (#S1), so that it can be linked.
 */

class StorySelector {
    /**
     * @param {Timeline} timeline - The rendered timeline.
     * @param {Array} stories - Objects with id, title, question, arc, key and supporting.
     */
    constructor(timeline, stories) {
        this.timeline = timeline;
        this.stories = new Map(stories.map(s => [s.id, s]));
        this.step = -1;
        const byId = id => document.getElementById(id);
        this.select = byId('story-select');
        this.steps = byId('story-steps');
        this.stepLabel = byId('story-step');
        this.text = byId('story-text');

        stories.forEach((s, i) => this.select.add(new Option(`${i + 1}. ${s.title}`, s.id)));
        this.select.addEventListener('change', () => { window.location.hash = this.select.value; });
        window.addEventListener('hashchange', () => this._show(window.location.hash.slice(1)));
        byId('story-prev').addEventListener('click', () => this._goTo(this.step - 1));
        byId('story-next').addEventListener('click', () => this._goTo(this.step + 1));
        this.stepLabel.addEventListener('click', () => {
            const node = this._node();
            if (node) window.showNodeDetails(node);
        });
        this._show(window.location.hash.slice(1));
    }

    _node() {
        return this.story && this.timeline.nodesById.get(this.story.key[this.step]);
    }

    _show(id) {
        this.story = this.stories.get(id) || null;
        this.select.value = this.story ? id : '';
        this.steps.hidden = this.text.hidden = !this.story;
        this.timeline.showStory(this.story);
        if (this.story) {
            const question = document.createElement('strong');
            question.textContent = this.story.question;
            this.text.replaceChildren(question, ` ${this.story.arc}`);
            this._goTo(0);
        } else {
            this.timeline.focusNode(null);
        }
    }

    _goTo(step) {
        const total = this.story.key.length;
        this.step = (step + total) % total;
        const node = this._node();
        this.stepLabel.textContent = `${this.step + 1}/${total} ${node.longtitle || node.title} (${node.year})`;
        this.timeline.focusNode(node.id);
    }
}

export { StorySelector };
