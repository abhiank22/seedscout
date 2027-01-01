# Paired analysis of the same development conversations across three runs.
cases <- read.csv("stdin", stringsAsFactors = FALSE)
stopifnot(
  nrow(cases) > 0, identical(cases$case, seq_len(nrow(cases))),
  all(cases$first %in% 0:1), all(cases$saved %in% 0:1), all(cases$current %in% 0:1),
  all(cases$matched <= cases$cards), all(cases$matched >= 0),
  all(cases$protected <= cases$blocked), all(cases$blocked <= cases$cards), all(cases$protected >= 0)
)

line <- function(...) cat(..., "\n", sep = "")
fraction <- function(x) sprintf("%d/%d", sum(x), length(x))
summary_row <- function(label, rows) {
  line("| ", label, " | ", fraction(rows$first), " | ", fraction(rows$saved),
       " | ", fraction(rows$current), " |")
}

line("# SeedScout chat evaluation")
line()
line("[December 29, 2026 cases](../web/validation-2026-12-29.json) · ",
     "[Run the evaluation](README.md)")
line()
line("Each conversation starts with a solo Duke graduate founder at the idea stage. The clock is fixed at 17:00 UTC on December 29, 2026. A question can change the profile within that conversation.")
line()
line("| Expected response | First attempt | Saved replay | Local run |")
line("| --- | ---: | ---: | ---: |")
for (label in unique(cases$group)) {
  summary_row(label, cases[cases$group == label, ])
}
summary_row("**All conversations**", cases)
line()
line("## What changed")
line()
# Count gains and losses separately. Equal overall scores can hide different failures.
gains <- sum(cases$current > cases$saved)
losses <- sum(cases$current < cases$saved)
if (gains + losses == 0) {
  line("Every conversation had the same pass or miss outcome as the saved replay.")
} else {
  line("Compared with the saved replay, **", gains, "** changed from miss to pass and **",
       losses, "** changed from pass to miss.")
}
review <- subset(cases, first != saved | saved != current | current == 0)
if (nrow(review)) {
  line()
  line("Cases with a change in outcome or a remaining miss appear below. ",
       "Numbers follow the order in the case file.")
  line()
  line("| Case | Expected | First IDs | Local IDs | First → saved → local |")
  line("| ---: | --- | --- | --- | --- |")
  for (i in seq_len(nrow(review))) {
    row <- review[i, ]
    outcomes <- c(row$first, row$saved, row$current)
    line("| ", row$case, " | ", row$expected, " | ", row$previous_ids, " | ",
         row$actual, " | ", paste(ifelse(outcomes == 1, "Pass", "Miss"), collapse = " → "), " |")
  }
}

line()
line("## Additional checks on this run")
line()
line("- ", sum(cases$matched), "/", sum(cases$cards),
     " program cards matched the provider link saved in the catalog.")
line("- ", sum(cases$protected), "/", sum(cases$blocked),
     " restricted or past-cycle cards showed the expected warning and disabled saving.")
line()
line("Cards can repeat across conversations. These checks do not establish eligibility, ",
     "current deadlines or whether a provider is accepting applications.")
line()
line("These are repeated developer examples. They cannot estimate performance on new questions ",
     "or establish the quality of AI-generated answers.")
