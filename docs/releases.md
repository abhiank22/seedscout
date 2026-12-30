# Release process

The source snapshot corresponds to deployment 16, commit `b535859854f1e614875d9301cbcbbf5579cbba71`. Keep deployment credentials and private hosting identifiers outside GitHub. Preserve the local placeholder in the hosting manifest.

1. Start from the latest main branch. Import the reviewed source changes and generated evaluation reports, excluding runtime state and keys.
2. Update VERSION and CHANGELOG.md. Run the checks from README.md. Review the diff for unintended data or dependencies.
3. Open a pull request. After review, merge the tested commit and check the GitHub Actions result. Verify the release against the intended deployment and record the deployment commit.
4. Create an annotated tag matching VERSION and a GitHub release using the changelog. Use a new version for corrections. Leave old tags intact.
5. If a regression reaches main, revert the change in a new commit and rerun the same checks. Reverting a GitHub commit does not change the separate hosted deployment.

The workflow checks source changes. It has read-only repository access, does not deploy, and never calls a live AI service. Future hosted changes need a source sync before tagging.
