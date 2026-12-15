use serde::{Deserialize, Serialize};
use std::cell::RefCell;
use wasm_bindgen::prelude::*;
use web_sys::{
    Document, Element, Event, EventTarget, HtmlInputElement, HtmlTextAreaElement, Storage, Window,
};

const DISCORD_URL: &str = "https://discord.com/users/1121858423970078861";
const STEAM_URL: &str = "https://steamcommunity.com/profiles/76561199249888484/";
const COMMENTS_KEY: &str = "bladison_guestbook_v1";

thread_local! {
    // Browser event callbacks must stay alive for as long as their listeners are attached.
    static EVENT_HANDLERS: RefCell<Vec<Closure<dyn FnMut(Event)>>> = const { RefCell::new(Vec::new()) };
}

#[derive(Clone, Debug, Serialize, Deserialize)]
struct Comment {
    id: u64,
    name: String,
    message: String,
}

fn window() -> Window {
    web_sys::window().expect("browser window is unavailable")
}

fn document() -> Document {
    window().document().expect("browser document is unavailable")
}

fn element(id: &str) -> Element {
    document()
        .get_element_by_id(id)
        .unwrap_or_else(|| panic!("missing page element: #{id}"))
}

fn storage() -> Option<Storage> {
    window().local_storage().ok().flatten()
}

fn add_listener<T, F>(target: &T, event_name: &str, callback: F)
where
    T: AsRef<JsValue>,
    F: FnMut(Event) + 'static,
{
    let handler = Closure::wrap(Box::new(callback) as Box<dyn FnMut(Event)>);
    let event_target: &EventTarget = target.as_ref().unchecked_ref();
    event_target
        .add_event_listener_with_callback(event_name, handler.as_ref().unchecked_ref())
        .expect("failed to attach browser event listener");
    EVENT_HANDLERS.with(|handlers| handlers.borrow_mut().push(handler));
}

fn load_comments() -> Vec<Comment> {
    storage()
        .and_then(|store| store.get_item(COMMENTS_KEY).ok().flatten())
        .and_then(|raw| serde_json::from_str::<Vec<Comment>>(&raw).ok())
        .unwrap_or_default()
}

fn save_comments(comments: &[Comment]) {
    if let (Some(store), Ok(json)) = (storage(), serde_json::to_string(comments)) {
        let _ = store.set_item(COMMENTS_KEY, &json);
    }
}

fn set_text(id: &str, text: &str) {
    element(id).set_text_content(Some(text));
}

fn append_terminal_line(command: &str, response: &str, tone: &str) {
    let doc = document();
    let output = element("terminal-output");

    let entry = doc.create_element("div").expect("create terminal entry");
    entry.set_class_name("terminal-entry");

    let command_line = doc.create_element("div").expect("create command line");
    command_line.set_class_name("terminal-command");
    command_line.set_text_content(Some(&format!("visitor@bladison:~$ {command}")));

    let response_line = doc.create_element("div").expect("create response line");
    response_line.set_class_name(&format!("terminal-response {tone}"));
    response_line.set_text_content(Some(response));

    entry.append_child(&command_line).expect("append command");
    entry.append_child(&response_line).expect("append response");
    output.append_child(&entry).expect("append terminal entry");

    if let Some(count) = doc.get_element_by_id("terminal-line-count") {
        let total = output.children().length();
        count.set_text_content(Some(&format!("LINES: {total}")));
    }

    if let Some(html_output) = output.dyn_ref::<web_sys::HtmlElement>() {
        html_output.set_scroll_top(html_output.scroll_height());
    }
}

fn scroll_to(id: &str) {
    if let Some(target) = document().get_element_by_id(id) {
        target.scroll_into_view();
    }
}

fn open_external(url: &str) {
    let _ = window().open_with_url_and_target(url, "_blank");
}

fn run_command(raw_command: &str) {
    let command = raw_command.trim().to_lowercase();
    if command.is_empty() {
        return;
    }

    if command == "clear" {
        element("terminal-output").set_inner_html("");
        set_text("terminal-line-count", "LINES: 0");
        return;
    }

    let (response, tone) = match command.as_str() {
        "help" => (
            "COMMANDS: about · games · dis · steam · comment · clear · help",
            "response-info",
        ),
        "about" | "whoami" => {
            scroll_to("about");
            (
                "IDENTITY: Bladison. Gamer, explorer, and player one. Welcome to my corner of the internet.",
                "response-success",
            )
        }
        "games" => {
            scroll_to("profiles");
            (
                "GAME MODE: explore my gaming links and add your recommendations in the guestbook below.",
                "response-success",
            )
        }
        "comment" | "guestbook" => {
            scroll_to("comments");
            ("GUESTBOOK: scroll complete. Leave a message below.", "response-success")
        }
        "dis" | "discord" => {
            open_external(DISCORD_URL);
            ("OPENING BLADISON'S DISCORD PROFILE IN A NEW TAB...", "response-success")
        }
        "steam" => {
            open_external(STEAM_URL);
            ("OPENING BLADISON'S STEAM PROFILE IN A NEW TAB...", "response-success")
        }
        _ => {
            append_terminal_line(
                &command,
                &format!("UNKNOWN COMMAND: '{command}'. Type 'help' to see available commands."),
                "response-error",
            );
            return;
        }
    };

    append_terminal_line(&command, response, tone);
}

fn clear_element(element: &Element) {
    while let Some(child) = element.first_child() {
        let _ = element.remove_child(&child);
    }
}

fn make_element(tag: &str, class_name: &str, text: &str) -> Element {
    let node = document().create_element(tag).expect("create DOM element");
    node.set_class_name(class_name);
    node.set_text_content(Some(text));
    node
}

fn render_comments(comments: &[Comment]) {
    let list = element("comment-list");
    clear_element(&list);
    set_text("comment-total", &format!("{:02}", comments.len()));

    if comments.is_empty() {
        let empty = make_element("div", "empty-comments", "");
        let dots = make_element("div", "empty-comment-icon", "···");
        let title = make_element("strong", "", "NO MESSAGES YET");
        let hint = make_element("p", "", "Be the first visitor to leave a trace.");
        let _ = empty.append_child(&dots);
        let _ = empty.append_child(&title);
        let _ = empty.append_child(&hint);
        let _ = list.append_child(&empty);
        return;
    }

    for comment in comments {
        let card = make_element("article", "comment-card", "");
        let top = make_element("div", "comment-card-top", "");
        let initial = comment.name.chars().next().unwrap_or('G').to_uppercase().to_string();
        let avatar = make_element("span", "comment-avatar", &initial);
        let author = make_element("div", "comment-author", "");
        let author_name = make_element("strong", "", &comment.name);
        let author_meta = make_element("small", "", "VISITOR / LOCAL ENTRY");
        let delete = make_element("button", "delete-comment", "×");
        delete.set_attribute("type", "button").ok();
        delete.set_attribute("data-delete-comment", &comment.id.to_string()).ok();
        delete.set_attribute("aria-label", "Remove this local comment").ok();

        let _ = author.append_child(&author_name);
        let _ = author.append_child(&author_meta);
        let _ = top.append_child(&avatar);
        let _ = top.append_child(&author);
        let _ = top.append_child(&delete);

        let message = make_element("p", "comment-message", &comment.message);
        let _ = card.append_child(&top);
        let _ = card.append_child(&message);
        let _ = list.append_child(&card);
    }
}

fn initialise_terminal() {
    let doc = document();

    let form = element("command-form");
    let input: HtmlInputElement = element("command-input")
        .dyn_into()
        .expect("command input must be an input element");

    let form_input = input.clone();
    add_listener(&form, "submit", move |event: Event| {
        event.prevent_default();
        let value = form_input.value();
        run_command(&value);
        form_input.set_value("");
    });

    let buttons = doc
        .query_selector_all("[data-command]")
        .expect("find terminal shortcut buttons");

    for index in 0..buttons.length() {
        if let Some(node) = buttons.item(index) {
            if let Ok(button) = node.dyn_into::<Element>() {
                let command = button.get_attribute("data-command").unwrap_or_default();
                add_listener(&button, "click", move |_| run_command(&command));
            }
        }
    }
}

fn initialise_mobile_navigation() {
    let button = element("mobile-menu");
    let nav = element("site-nav");
    let nav_for_click = nav.clone();

    add_listener(&button, "click", move |_| {
        let is_open = nav_for_click.class_list().contains("nav-open");
        if is_open {
            nav_for_click.class_list().remove_1("nav-open").ok();
            button_set_expanded(false);
        } else {
            nav_for_click.class_list().add_1("nav-open").ok();
            button_set_expanded(true);
        }
    });

    if let Ok(links) = nav.query_selector_all("a") {
        for index in 0..links.length() {
            if let Some(node) = links.item(index) {
                if let Ok(link) = node.dyn_into::<Element>() {
                    let nav_to_close = nav.clone();
                    add_listener(&link, "click", move |_| {
                        nav_to_close.class_list().remove_1("nav-open").ok();
                        button_set_expanded(false);
                    });
                }
            }
        }
    }
}

fn button_set_expanded(expanded: bool) {
    if let Some(button) = document().get_element_by_id("mobile-menu") {
        button.set_attribute("aria-expanded", if expanded { "true" } else { "false" }).ok();
        button.set_text_content(Some(if expanded { "CLOSE ×" } else { "MENU +" }));
    }
}

fn initialise_guestbook() {
    let initial_comments = load_comments();
    render_comments(&initial_comments);

    let name_input: HtmlInputElement = element("visitor-name")
        .dyn_into()
        .expect("visitor name must be an input");
    let message_input: HtmlTextAreaElement = element("visitor-message")
        .dyn_into()
        .expect("visitor message must be a textarea");
    let count_input = message_input.clone();

    add_listener(&message_input, "input", move |_| {
        let count = count_input.value().chars().count();
        set_text("character-count", &format!("{count} / 500"));
    });

    let form = element("comment-form");
    let name_for_submit = name_input.clone();
    let message_for_submit = message_input.clone();

    add_listener(&form, "submit", move |event: Event| {
        event.prevent_default();

        let message = message_for_submit.value().trim().to_string();
        let name = name_for_submit.value().trim().to_string();

        if message.is_empty() {
            set_text("comment-notice", "Write a message before posting.");
            return;
        }
        if message.chars().count() > 500 {
            set_text("comment-notice", "Messages are limited to 500 characters.");
            return;
        }

        let mut comments = load_comments();
        let next_id = comments.iter().map(|comment| comment.id).max().unwrap_or(0) + 1;
        let safe_name: String = if name.is_empty() {
            "Guest".to_string()
        } else {
            name.chars().take(28).collect()
        };

        comments.insert(0, Comment {
            id: next_id,
            name: safe_name,
            message,
        });

        save_comments(&comments);
        render_comments(&comments);
        message_for_submit.set_value("");
        set_text("character-count", "0 / 500");
        set_text("comment-notice", "Message saved in this browser.");
    });

    let list = element("comment-list");
    add_listener(&list, "click", move |event: Event| {
        let Some(target) = event.target() else { return };
        let Ok(target_element) = target.dyn_into::<Element>() else { return };
        let Some(id_value) = target_element.get_attribute("data-delete-comment") else { return };
        let Ok(id) = id_value.parse::<u64>() else { return };

        let mut comments = load_comments();
        comments.retain(|comment| comment.id != id);
        save_comments(&comments);
        render_comments(&comments);
        set_text("comment-notice", "Your local copy was removed.");
    });
}

#[wasm_bindgen(start)]
pub fn start() {
    initialise_terminal();
    initialise_mobile_navigation();
    initialise_guestbook();
}
